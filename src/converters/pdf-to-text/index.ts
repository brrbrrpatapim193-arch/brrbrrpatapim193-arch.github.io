import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { bindDropzone, type DropzoneController } from '../../components/dropzone';
import { Feedback, announce, focusResultHeading } from '../../components/feedback';
import { $, $optional, setHidden, setText } from '../../utilities/dom';
import { CancelledError, isCancelledError } from '../../utilities/errors';
import { triggerDownload, validateSelectedFile } from '../../utilities/files';
import { countCharacters, countWords, formatBytes, sanitizeBaseName } from '../../utilities/format';
import { PageRangeError, parsePageRange } from '../../utilities/pdf-range';
import { extractPageText, type PdfTextItemLike } from './extract-text';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type UiState = 'idle' | 'loading' | 'ready' | 'extracting';
type PageMode = 'all' | 'selected';

function mapPdfLoadError(error: unknown): { title: string; message: string } {
  const details = error as { name?: string; code?: number } | null;
  const name = details?.name || '';
  const code = details?.code;

  if (name === 'PasswordException') {
    return {
      title: 'This PDF is password-protected',
      message:
        code === 2
          ? "This PDF is locked with a password, so its text can't be extracted here. Remove the password by exporting an unlocked copy from the app that created it, then try again."
          : "This PDF requires a password before it can be opened, so its text can't be extracted here. Remove the password by exporting an unlocked copy from the app that created it, then try again.",
    };
  }
  if (name === 'InvalidPDFException') {
    return {
      title: "This PDF couldn't be opened",
      message:
        "The file doesn't look like a valid PDF or it may be damaged. Try exporting it again from the original application, or choose a different PDF.",
    };
  }
  if (name === 'MissingPDFException') {
    return {
      title: "This PDF couldn't be opened",
      message: 'The file could not be read. It may have moved or been removed from your device before it finished loading.',
    };
  }
  return {
    title: "This PDF couldn't be opened",
    message:
      "The PDF reader couldn't process this file. It may be damaged, incomplete, password-protected, or use an unsupported PDF feature. Try re-exporting it or choosing another PDF.",
  };
}

export function initPdfToText(): void {
  const root = $optional<HTMLElement>('[data-pdf-converter]');
  if (!root) return;

  const dropzoneEl = $<HTMLElement>('[data-dropzone]', root);
  const fileInput = $<HTMLInputElement>('[data-file-input]', root);
  const fileCard = $<HTMLElement>('[data-file-card]', root);
  const fileNameEl = $<HTMLElement>('[data-file-name]', root);
  const fileMetaEl = $<HTMLElement>('[data-file-meta]', root);
  const clearFileButton = $<HTMLButtonElement>('[data-clear-file]', root);
  const totalPagesEl = $optional<HTMLElement>('[data-total-pages]');
  const modeRadios = Array.from(root.querySelectorAll<HTMLInputElement>('input[name="pdf-pages-mode"]'));
  const rangeInput = $<HTMLInputElement>('[data-page-range]', root);
  const rangeField = $optional<HTMLElement>('[data-range-field]', root);
  const separatorsCheckbox = $<HTMLInputElement>('[data-separators]', root);
  const convertButton = $<HTMLButtonElement>('[data-convert]', root);
  const cancelButton = $<HTMLButtonElement>('[data-cancel]', root);
  const actionRow = $optional<HTMLElement>('[data-action-row]', root);
  const resultPanel = $<HTMLElement>('[data-result]', root);
  const resultHeading = $optional<HTMLElement>('[data-result-heading]', root);
  const output = $<HTMLTextAreaElement>('[data-output]', root);
  const charCountEl = $optional<HTMLElement>('[data-char-count]', root);
  const wordCountEl = $optional<HTMLElement>('[data-word-count]', root);
  const emptyNotice = $optional<HTMLElement>('[data-empty-text]', root);
  const copyButton = $<HTMLButtonElement>('[data-copy]', root);
  const downloadButton = $<HTMLButtonElement>('[data-download]', root);
  const clearTextButton = $<HTMLButtonElement>('[data-clear]', root);
  const copyFeedback = $optional<HTMLElement>('[data-copy-feedback]', root);

  const feedback = new Feedback(root);
  let dropzone: DropzoneController;
  let selectedFile: File | null = null;
  let pdfDoc: PDFDocumentProxy | null = null;
  let loadingTask: PDFDocumentLoadingTask | null = null;
  let state: UiState = 'idle';
  let loadSeq = 0;
  let jobToken = 0;
  let copyFeedbackTimer = 0;

  const getMode = (): PageMode =>
    modeRadios.some((radio) => radio.checked && radio.value === 'selected') ? 'selected' : 'all';

  const setMode = (mode: PageMode): void => {
    for (const radio of modeRadios) radio.checked = radio.value === mode;
  };

  const updateRangeMode = (): void => {
    const rangeEnabled = state === 'ready' && getMode() === 'selected';
    rangeInput.disabled = !rangeEnabled;
    rangeInput.setAttribute('aria-disabled', String(!rangeEnabled));
    if (rangeField) rangeField.setAttribute('aria-disabled', String(!rangeEnabled));
  };

  const renderState = (): void => {
    const busy = state === 'loading' || state === 'extracting';
    dropzone.setDisabled(busy);
    for (const radio of modeRadios) radio.disabled = state !== 'ready';
    separatorsCheckbox.disabled = state !== 'ready';
    clearFileButton.disabled = busy || state === 'idle';
    convertButton.disabled = state !== 'ready';
    setHidden(convertButton, busy);
    setHidden(cancelButton, !busy);
    if (actionRow) setHidden(actionRow, false);
    updateRangeMode();
  };

  const teardownDocument = (): void => {
    jobToken += 1;
    const task = loadingTask;
    const doc = pdfDoc;
    loadingTask = null;
    pdfDoc = null;
    if (task) {
      void task.destroy().catch(() => undefined);
    }
    if (doc) {
      void doc.loadingTask.destroy().catch(() => undefined);
    }
  };

  const updateCounts = (): void => {
    const text = output.value;
    const chars = countCharacters(text);
    const words = countWords(text);
    setText(charCountEl, `${chars.toLocaleString('en-US')} character${chars === 1 ? '' : 's'}`);
    setText(wordCountEl, `${words.toLocaleString('en-US')} word${words === 1 ? '' : 's'}`);
    const hasText = text.trim().length > 0;
    copyButton.disabled = !hasText;
    downloadButton.disabled = !hasText;
    clearTextButton.disabled = text.length === 0;
    if (hasText && emptyNotice) setHidden(emptyNotice, true);
  };

  const resetResultPanel = (): void => {
    setHidden(resultPanel, true);
    output.value = '';
    if (emptyNotice) setHidden(emptyNotice, true);
    if (copyFeedback) setText(copyFeedback, '');
    window.clearTimeout(copyFeedbackTimer);
    updateCounts();
  };

  const showResult = (): void => {
    setHidden(resultPanel, false);
    updateCounts();
    focusResultHeading(resultHeading);
  };

  const hideFileCard = (): void => {
    setHidden(fileCard, true);
    setText(fileNameEl, '');
    setText(fileMetaEl, '');
  };

  const resetAll = (focusDropzone = false): void => {
    loadSeq += 1;
    teardownDocument();
    selectedFile = null;
    state = 'idle';
    hideFileCard();
    setText(totalPagesEl, '—');
    setMode('all');
    rangeInput.value = '';
    resetResultPanel();
    dropzone.reset();
    feedback.hideProgress();
    feedback.clearError();
    feedback.clearStatus();
    renderState();
    if (focusDropzone) fileInput.focus();
  };

  const handleFile = async (file: File): Promise<void> => {
    if (state === 'loading' || state === 'extracting') return;

    const validationError = validateSelectedFile(file, {
      extensions: ['.pdf'],
      mimeTypes: ['application/pdf'],
      label: 'a PDF file (.pdf)',
    });
    if (validationError) {
      feedback.showError('File not supported', validationError);
      announce(validationError);
      return;
    }

    const seq = ++loadSeq;
    teardownDocument();
    resetResultPanel();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();

    selectedFile = file;
    state = 'loading';
    setText(fileNameEl, file.name);
    setText(fileMetaEl, `${formatBytes(file.size)} · Reading PDF…`);
    setText(totalPagesEl, 'Loading…');
    setHidden(fileCard, false);
    setMode('all');
    rangeInput.value = '';
    renderState();
    feedback.startProgress({
      label: 'Reading PDF…',
      note: 'Counting pages and checking that the file can be opened.',
      indeterminate: true,
    });
    announce('Reading PDF…');

    try {
      const buffer = await file.arrayBuffer();
      if (seq !== loadSeq) return;

      const task = getDocument({
        data: new Uint8Array(buffer),
        useSystemFonts: true,
      });
      loadingTask = task;

      const doc = await task.promise;
      if (seq !== loadSeq) {
        void doc.loadingTask.destroy().catch(() => undefined);
        return;
      }

      loadingTask = null;
      pdfDoc = doc;
      state = 'ready';
      const pageWord = doc.numPages === 1 ? 'page' : 'pages';
      setText(fileMetaEl, `${formatBytes(file.size)} · ${doc.numPages} ${pageWord}`);
      setText(totalPagesEl, String(doc.numPages));
      feedback.hideProgress();
      renderState();
      announce(`PDF loaded: ${doc.numPages} ${pageWord}. Choose a page range and select Extract text.`);
    } catch (error) {
      if (seq !== loadSeq) return;
      loadingTask = null;
      pdfDoc = null;
      selectedFile = null;
      state = 'idle';
      hideFileCard();
      setText(totalPagesEl, '—');
      feedback.hideProgress();
      renderState();
      const mapped = mapPdfLoadError(error);
      feedback.showError(mapped.title, mapped.message);
      announce(`${mapped.title}. ${mapped.message}`);
    }
  };

  const handleExtract = async (): Promise<void> => {
    if (state !== 'ready' || !pdfDoc || !selectedFile) return;
    const doc = pdfDoc;
    const mode = getMode();

    let pages: number[];
    if (mode === 'selected') {
      try {
        pages = parsePageRange(rangeInput.value, doc.numPages);
      } catch (error) {
        if (error instanceof PageRangeError) {
          feedback.showError('Check the page range', error.message);
          announce(error.message);
          rangeInput.focus();
          rangeInput.select();
          return;
        }
        throw error;
      }
    } else {
      pages = Array.from({ length: doc.numPages }, (_, index) => index + 1);
    }

    const token = ++jobToken;
    feedback.clearError();
    feedback.clearStatus();
    resetResultPanel();
    state = 'extracting';
    renderState();
    feedback.startProgress({
      label: `Extracting page ${pages[0]} (1 of ${pages.length})…`,
      note: 'Text is read locally from the PDF. Documents with many pages take longer.',
      indeterminate: false,
      value: 0,
    });
    announce('Extracting text from PDF…');

    const parts: string[] = [];

    try {
      for (let index = 0; index < pages.length; index += 1) {
        if (token !== jobToken) throw new CancelledError();
        const pageNumber = pages[index];
        feedback.updateProgress(
          (index / pages.length) * 100,
          `Extracting page ${pageNumber} (${index + 1} of ${pages.length})…`,
        );

        const page = await doc.getPage(pageNumber);
        if (token !== jobToken) {
          page.cleanup();
          throw new CancelledError();
        }
        const content = await page.getTextContent();
        if (token !== jobToken) {
          page.cleanup();
          throw new CancelledError();
        }
        parts.push(extractPageText(content.items as unknown as PdfTextItemLike[]));
        page.cleanup();
        feedback.updateProgress(
          ((index + 1) / pages.length) * 100,
          `Extracting page ${pageNumber} (${index + 1} of ${pages.length})…`,
        );
      }

      if (token !== jobToken) throw new CancelledError();

      const hasAnyText = parts.some((part) => part.trim().length > 0);
      let combined = '';
      if (hasAnyText) {
        if (separatorsCheckbox.checked) {
          combined = parts
            .map((text, index) => `--- Page ${pages[index]} ---\n${text.trim()}`)
            .join('\n\n');
        } else {
          combined = parts
            .map((text) => text.trim())
            .filter(Boolean)
            .join('\n\n');
        }
        if (combined) combined += '\n';
      }

      state = 'ready';
      feedback.updateProgress(100);
      feedback.hideProgress();
      renderState();
      output.value = combined;
      showResult();

      if (!hasAnyText) {
        if (emptyNotice) setHidden(emptyNotice, false);
        announce('No selectable text was found in the selected pages. This PDF may be scanned.');
      } else {
        const words = countWords(combined);
        announce(`Text extracted from ${pages.length} page${pages.length === 1 ? '' : 's'}: ${words} words.`);
      }
    } catch (error) {
      if (isCancelledError(error) || token !== jobToken) return;
      state = 'ready';
      feedback.showError(
        'Text extraction failed',
        "The PDF reader couldn't extract text from one of the selected pages. The PDF may be damaged or use an unsupported text encoding. Try a different page range or re-export the PDF.",
      );
      announce("Text extraction failed. The PDF may be damaged or use an unsupported text encoding.");
      renderState();
    }
  };

  const handleCancel = (): void => {
    if (state === 'loading') {
      loadSeq += 1;
      teardownDocument();
      selectedFile = null;
      state = 'idle';
      hideFileCard();
      setText(totalPagesEl, '—');
      feedback.hideProgress();
      feedback.clearError();
      feedback.showStatus('Reading cancelled. Choose a PDF file to try again.', 'info');
      renderState();
      announce('Reading cancelled.');
      return;
    }
    if (state === 'extracting') {
      jobToken += 1;
      state = 'ready';
      feedback.hideProgress();
      feedback.clearError();
      feedback.showStatus('Extraction cancelled. Your PDF is still loaded, so you can adjust the settings and try again.', 'info');
      renderState();
      announce('Extraction cancelled.');
    }
  };

  const handleCopy = async (): Promise<void> => {
    const text = output.value;
    if (!text.trim()) return;
    window.clearTimeout(copyFeedbackTimer);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(text);
      setText(copyFeedback, 'Copied to clipboard.');
      announce('Text copied to clipboard.');
    } catch {
      try {
        output.focus();
        output.select();
        const copied = document.execCommand('copy');
        if (!copied) throw new Error('Copy command was rejected');
        setText(copyFeedback, 'Copied to clipboard.');
        announce('Text copied to clipboard.');
      } catch {
        output.focus();
        output.select();
        setText(
          copyFeedback,
          'Copying automatically was blocked. The text is selected — press Ctrl+C (or Cmd+C) to copy it.',
        );
      }
    }
    copyFeedbackTimer = window.setTimeout(() => setText(copyFeedback, ''), 5000);
  };

  const handleDownload = (): void => {
    const text = output.value;
    if (!text.trim()) return;
    const filename = `${sanitizeBaseName(selectedFile?.name || 'extracted-text')}.txt`;
    triggerDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), filename);
    setText(copyFeedback, `Download started: ${filename}`);
    announce(`Download started: ${filename}`);
    window.clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = window.setTimeout(() => setText(copyFeedback, ''), 5000);
  };

  const handleClearText = (): void => {
    output.value = '';
    if (emptyNotice) setHidden(emptyNotice, true);
    updateCounts();
    setText(copyFeedback, 'Text cleared. You can extract again or choose another PDF.');
    output.focus();
    announce('Extracted text cleared.');
  };

  dropzone = bindDropzone(dropzoneEl, fileInput, (file) => {
    void handleFile(file);
  });

  convertButton.addEventListener('click', () => {
    void handleExtract();
  });
  cancelButton.addEventListener('click', handleCancel);
  clearFileButton.addEventListener('click', () => resetAll(true));
  copyButton.addEventListener('click', () => {
    void handleCopy();
  });
  downloadButton.addEventListener('click', handleDownload);
  clearTextButton.addEventListener('click', handleClearText);

  output.addEventListener('input', () => {
    updateCounts();
    setText(copyFeedback, '');
  });

  for (const radio of modeRadios) {
    radio.addEventListener('change', () => {
      feedback.clearError();
      updateRangeMode();
      if (getMode() === 'selected' && state === 'ready') rangeInput.focus();
    });
  }

  rangeInput.addEventListener('input', () => feedback.clearError());
  rangeInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && state === 'ready') {
      event.preventDefault();
      void handleExtract();
    }
  });

  setText(totalPagesEl, '—');
  updateCounts();
  renderState();

  window.addEventListener(
    'pagehide',
    () => {
      loadSeq += 1;
      teardownDocument();
    },
    { once: true },
  );
}

