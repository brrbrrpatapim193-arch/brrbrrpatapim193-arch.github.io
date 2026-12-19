import { bindDropzone, type DropzoneController } from '../../components/dropzone';
import { Feedback, announce, focusResultHeading } from '../../components/feedback';
import { $, $optional, setHidden, setText } from '../../utilities/dom';
import { toErrorMessage } from '../../utilities/errors';
import { safeRevokeObjectUrl, validateSelectedFile } from '../../utilities/files';
import { countCharacters, countWords, formatBytes, sanitizeBaseName } from '../../utilities/format';
import {
  FONT_SIZES,
  MAX_TEXT_CHARACTERS,
  type MarginKey,
  type PaperSizeKey,
  type TextPdfOptions,
} from './pdf-builder';

const MAX_TEXT_FILE_BYTES = 5 * 1024 * 1024;

interface WorkerDoneMessage {
  type: 'done';
  buffer: ArrayBuffer;
  pageCount: number;
  wordCount: number;
  characterCount: number;
  lineCount: number;
}

interface WorkerErrorMessage {
  type: 'error';
  code: string;
  message: string;
  characters: string[];
}

type WorkerResponse = WorkerDoneMessage | WorkerErrorMessage;

type UiState = 'idle' | 'reading' | 'ready' | 'converting';

function describeCharacters(characters: string[]): string {
  return characters
    .map((char) => {
      const codePoint = char.codePointAt(0) ?? 0;
      if (codePoint < 0x20 || codePoint === 0x7f) return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
      return `“${char}”`;
    })
    .join(', ');
}

function mapWorkerError(response: WorkerErrorMessage): { title: string; message: string } {
  switch (response.code) {
    case 'UNSUPPORTED_CHARACTERS': {
      const sample = response.characters.length > 0 ? ` (${describeCharacters(response.characters)})` : '';
      return {
        title: "Some characters can't be shown in the PDF",
        message: `The built-in PDF font supports English and most Western European languages, but it can't display characters such as${sample}. Remove or replace those characters, then try again.`,
      };
    }
    case 'TOO_MANY_PAGES':
    case 'TOO_LONG':
      return {
        title: 'This document is too long',
        message: `${response.message} Split it into smaller documents and generate each one separately.`,
      };
    case 'EMPTY':
      return {
        title: 'There is no text to convert',
        message: 'Add some text or upload a TXT file before generating a PDF.',
      };
    case 'INVALID_OPTIONS':
      return {
        title: "Those layout settings aren't supported",
        message: 'Choose a paper size, font size, and margin from the available options, then try again.',
      };
    default:
      return {
        title: "The PDF couldn't be generated",
        message:
          'Something went wrong while building the PDF. Try again, or use a shorter document or different layout settings.',
      };
  }
}

export function initTxtToPdf(): void {
  const root = $optional<HTMLElement>('[data-txt-pdf-converter]');
  if (!root) return;

  const dropzoneEl = $<HTMLElement>('[data-dropzone]', root);
  const fileInput = $<HTMLInputElement>('[data-file-input]', root);
  const fileCard = $<HTMLElement>('[data-file-card]', root);
  const fileNameEl = $<HTMLElement>('[data-file-name]', root);
  const fileMetaEl = $<HTMLElement>('[data-file-meta]', root);
  const clearFileButton = $<HTMLButtonElement>('[data-clear-file]', root);
  const textarea = $<HTMLTextAreaElement>('[data-text-input]', root);
  const statsEl = $optional<HTMLElement>('[data-text-stats]', root);
  const paperRadios = Array.from(root.querySelectorAll<HTMLInputElement>('input[name="paper-size"]'));
  const fontSelect = $<HTMLSelectElement>('[data-font-size]', root);
  const marginSelect = $<HTMLSelectElement>('[data-margin]', root);
  const pageNumbersCheckbox = $<HTMLInputElement>('[data-page-numbers]', root);
  const convertButton = $<HTMLButtonElement>('[data-convert]', root);
  const cancelButton = $<HTMLButtonElement>('[data-cancel]', root);
  const actionRow = $optional<HTMLElement>('[data-action-row]', root);
  const resultPanel = $<HTMLElement>('[data-result]', root);
  const resultHeading = $optional<HTMLElement>('[data-result-heading]', root);
  const resultSummary = $optional<HTMLElement>('[data-result-summary]', root);
  const downloadLink = $<HTMLAnchorElement>('[data-download]', root);
  const anotherButton = $<HTMLButtonElement>('[data-create-another]', root);

  const feedback = new Feedback(root);
  let dropzone: DropzoneController;
  let loadedFile: File | null = null;
  let state: UiState = 'idle';
  let resultUrl: string | null = null;
  let activeWorker: Worker | null = null;
  let readSeq = 0;
  let jobToken = 0;

  const getPaperSize = (): PaperSizeKey => {
    const checked = paperRadios.find((radio) => radio.checked)?.value;
    return checked === 'letter' ? 'letter' : 'a4';
  };

  const getMargin = (): MarginKey => {
    const value = marginSelect.value;
    return value === 'narrow' || value === 'wide' ? value : 'normal';
  };

  const getFontSize = (): number => {
    const parsed = Number.parseInt(fontSelect.value, 10);
    return FONT_SIZES.includes(parsed as (typeof FONT_SIZES)[number]) ? parsed : 12;
  };

  const updateStats = (): void => {
    const text = textarea.value;
    const chars = countCharacters(text);
    const words = countWords(text);
    setText(statsEl, `${chars.toLocaleString('en-US')} character${chars === 1 ? '' : 's'} · ${words.toLocaleString('en-US')} word${words === 1 ? '' : 's'}`);
  };

  const renderState = (): void => {
    const busy = state === 'reading' || state === 'converting';
    const hasResult = Boolean(resultUrl);
    dropzone.setDisabled(busy);
    textarea.readOnly = busy;
    for (const radio of paperRadios) radio.disabled = busy;
    fontSelect.disabled = busy;
    marginSelect.disabled = busy;
    pageNumbersCheckbox.disabled = busy;
    clearFileButton.disabled = busy || !loadedFile;
    convertButton.disabled = busy || hasResult || textarea.value.trim().length === 0;
    setHidden(convertButton, busy || hasResult);
    setHidden(cancelButton, !busy);
    if (actionRow) setHidden(actionRow, hasResult && !busy);
  };

  const clearResult = (): void => {
    if (resultUrl) {
      safeRevokeObjectUrl(resultUrl);
      resultUrl = null;
    }
    downloadLink.removeAttribute('href');
    setHidden(resultPanel, true);
    renderState();
  };

  const invalidateResult = (): void => {
    if (!resultUrl) return;
    clearResult();
  };

  const hideFileCard = (): void => {
    setHidden(fileCard, true);
    setText(fileNameEl, '');
    setText(fileMetaEl, '');
  };

  const showFileCard = (file: File, meta: string): void => {
    setText(fileNameEl, file.name);
    setText(fileMetaEl, meta);
    setHidden(fileCard, false);
  };

  const stopWorker = (): void => {
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
    }
  };

  const handleFile = async (file: File): Promise<void> => {
    if (state === 'reading' || state === 'converting') return;

    const validationError = validateSelectedFile(file, {
      extensions: ['.txt'],
      mimeTypes: ['text/plain'],
      label: 'a plain text file (.txt)',
    });
    if (validationError) {
      feedback.showError('File not supported', validationError);
      announce(validationError);
      return;
    }
    if (file.size > MAX_TEXT_FILE_BYTES) {
      const message = `This text file is ${formatBytes(file.size)}, which is larger than the 5 MB limit for browser-based PDF generation. Split it into smaller files and convert each one.`;
      feedback.showError('Text file is too large', message);
      announce(message);
      return;
    }

    const seq = ++readSeq;
    invalidateResult();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    state = 'reading';
    loadedFile = null;
    hideFileCard();
    renderState();
    feedback.startProgress({
      label: 'Reading text file…',
      note: 'Checking the file encoding and loading its contents into the editor.',
      indeterminate: true,
    });
    announce('Reading text file…');

    try {
      const buffer = await file.arrayBuffer();
      if (seq !== readSeq) return;

      const bytes = new Uint8Array(buffer);
      if (bytes.includes(0)) {
        feedback.hideProgress();
        state = 'ready';
        feedback.showError(
          "This doesn't look like a plain text file",
          'The file contains binary data, so it cannot be loaded as text. Choose a UTF-8 .txt file, or paste the text into the editor instead.',
        );
        renderState();
        return;
      }

      const decoded = new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/, '');
      if (!decoded.trim()) {
        feedback.hideProgress();
        state = 'ready';
        feedback.showError('This text file is empty', 'The file contains only whitespace, so there is nothing to turn into a PDF.');
        renderState();
        return;
      }
      if (countCharacters(decoded) > MAX_TEXT_CHARACTERS) {
        feedback.hideProgress();
        state = 'ready';
        feedback.showError(
          'This text file is too long',
          `TXT to PDF supports up to ${MAX_TEXT_CHARACTERS.toLocaleString('en-US')} characters per document. Split the file into smaller parts and convert each one.`,
        );
        renderState();
        return;
      }

      loadedFile = file;
      textarea.value = decoded;
      updateStats();
      state = 'ready';
      feedback.hideProgress();
      showFileCard(file, `${formatBytes(file.size)} · ${countCharacters(decoded).toLocaleString('en-US')} characters loaded`);
      renderState();
      announce(`${file.name} loaded. You can edit the text and choose your PDF layout settings.`);
    } catch (error) {
      if (seq !== readSeq) return;
      feedback.hideProgress();
      state = 'ready';
      feedback.showError(
        "The text file couldn't be read",
        `The file could not be read from your device (${toErrorMessage(error)}). Try choosing it again.`,
      );
      renderState();
    }
  };

  const handleGenerate = (): void => {
    if (state === 'reading' || state === 'converting') return;
    const text = textarea.value;
    if (!text.trim()) {
      feedback.showError('Add some text first', 'Paste or type text, or upload a TXT file, before generating a PDF.');
      textarea.focus();
      return;
    }
    if (countCharacters(text) > MAX_TEXT_CHARACTERS) {
      feedback.showError(
        'This text is too long',
        `TXT to PDF supports up to ${MAX_TEXT_CHARACTERS.toLocaleString('en-US')} characters per document. Remove some text or split it into smaller documents.`,
      );
      return;
    }

    const options: TextPdfOptions = {
      paperSize: getPaperSize(),
      fontSize: getFontSize(),
      margin: getMargin(),
      pageNumbers: pageNumbersCheckbox.checked,
      title: loadedFile ? sanitizeBaseName(loadedFile.name) : 'document',
    };

    clearResult();
    feedback.clearError();
    feedback.clearStatus();
    state = 'converting';
    renderState();
    feedback.startProgress({
      label: 'Building your PDF…',
      note: 'Laying out text and calculating page breaks. Long documents take a few moments.',
      indeterminate: true,
    });
    announce('Building your PDF…');

    const token = ++jobToken;
    stopWorker();

    let worker: Worker;
    try {
      worker = new Worker(new URL('../../workers/txt-to-pdf.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      state = 'ready';
      feedback.showError(
        "The PDF builder couldn't start",
        'Your browser could not start the background worker used to build the PDF. Reload the page and try again.',
      );
      renderState();
      return;
    }
    activeWorker = worker;
    let settled = false;

    const finishWorker = () => {
      if (activeWorker === worker) activeWorker = null;
      worker.terminate();
    };

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if (token !== jobToken || settled) return;
      settled = true;
      finishWorker();
      const data = event.data;

      if (data.type === 'done') {
        const blob = new Blob([data.buffer], { type: 'application/pdf' });
        resultUrl = URL.createObjectURL(blob);
        const filename = `${loadedFile ? sanitizeBaseName(loadedFile.name) : 'document'}.pdf`;
        downloadLink.href = resultUrl;
        downloadLink.download = filename;
        const pageWord = data.pageCount === 1 ? 'page' : 'pages';
        setText(
          resultSummary,
          `${filename} · ${data.pageCount.toLocaleString('en-US')} ${pageWord} · ${data.wordCount.toLocaleString('en-US')} words · ${formatBytes(blob.size)}`,
        );
        state = 'ready';
        feedback.updateProgress(100);
        feedback.hideProgress();
        renderState();
        setHidden(resultPanel, false);
        focusResultHeading(resultHeading);
        announce(`PDF ready: ${data.pageCount} ${pageWord}. Download is available.`);
      } else {
        state = 'ready';
        feedback.hideProgress();
        const mapped = mapWorkerError(data);
        feedback.showError(mapped.title, mapped.message);
        announce(`${mapped.title}. ${mapped.message}`);
        renderState();
      }
    };

    worker.onerror = (event) => {
      if (token !== jobToken || settled) return;
      settled = true;
      event.preventDefault();
      finishWorker();
      state = 'ready';
      feedback.showError(
        "The PDF couldn't be generated",
        'The background PDF builder stopped unexpectedly. Try again with a shorter document or different settings.',
      );
      renderState();
    };

    worker.postMessage({ text, options });
  };

  const handleCancel = (): void => {
    if (state === 'reading') {
      readSeq += 1;
      state = 'ready';
      feedback.hideProgress();
      feedback.clearError();
      feedback.showStatus('Reading cancelled. Your current text was kept.', 'info');
      renderState();
      announce('Reading cancelled.');
      return;
    }
    if (state === 'converting') {
      jobToken += 1;
      stopWorker();
      state = 'ready';
      feedback.hideProgress();
      feedback.clearError();
      feedback.showStatus(
        'PDF generation cancelled. Your text is still here, so you can adjust it and try again.',
        'info',
      );
      renderState();
      announce('PDF generation cancelled.');
    }
  };

  const clearLoadedFile = (): void => {
    loadedFile = null;
    hideFileCard();
    dropzone.reset();
    feedback.clearError();
    renderState();
    announce('Uploaded file removed. The text is still in the editor.');
    textarea.focus();
  };

  const handleCreateAnother = (): void => {
    clearResult();
    loadedFile = null;
    hideFileCard();
    dropzone.reset();
    textarea.value = '';
    updateStats();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    renderState();
    textarea.focus();
    announce('Ready for new text. Your layout settings were kept.');
  };

  dropzone = bindDropzone(dropzoneEl, fileInput, (file) => {
    void handleFile(file);
  });

  convertButton.addEventListener('click', handleGenerate);
  cancelButton.addEventListener('click', handleCancel);
  clearFileButton.addEventListener('click', clearLoadedFile);
  anotherButton.addEventListener('click', handleCreateAnother);

  textarea.addEventListener('input', () => {
    updateStats();
    feedback.clearError();
    invalidateResult();
    renderState();
  });

  for (const control of [...paperRadios, fontSelect, marginSelect, pageNumbersCheckbox]) {
    control.addEventListener('change', () => {
      feedback.clearError();
      invalidateResult();
      renderState();
    });
  }

  updateStats();
  renderState();

  window.addEventListener(
    'pagehide',
    () => {
      readSeq += 1;
      jobToken += 1;
      stopWorker();
      if (resultUrl) safeRevokeObjectUrl(resultUrl);
    },
    { once: true },
  );
}
