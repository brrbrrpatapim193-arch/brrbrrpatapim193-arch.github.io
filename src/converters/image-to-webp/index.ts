import { bindDropzone, type DropzoneController } from '../../components/dropzone';
import { Feedback, announce, focusResultHeading } from '../../components/feedback';
import { $, $optional, setHidden, setText } from '../../utilities/dom';
import { CancelledError, isCancelledError } from '../../utilities/errors';
import { safeRevokeObjectUrl, validateSelectedFile } from '../../utilities/files';
import { formatBytes, percentDifference, sanitizeBaseName } from '../../utilities/format';
import {
  canEncodeWebp,
  convertImageOnMainThread,
  ImageConversionError,
  type ImageConversionResult,
} from './convert-image';

const LARGE_FILE_BYTES = 30 * 1024 * 1024;
const LARGE_PIXEL_COUNT = 36_000_000;

type UiState = 'idle' | 'loading' | 'ready' | 'converting' | 'done';

interface WorkerDoneMessage {
  type: 'done';
  blob: Blob;
  width: number;
  height: number;
  mime: string;
}

interface WorkerErrorMessage {
  type: 'error';
  code: string;
  message: string;
}

type WorkerResponse = WorkerDoneMessage | WorkerErrorMessage;

function imageFormatLabel(file: File): string {
  const lower = file.name.toLowerCase();
  if (file.type === 'image/png' || lower.endsWith('.png')) return 'PNG';
  if (file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'JPG';
  return 'Image';
}

function qualityHint(value: number): string {
  if (value <= 50) return 'Smaller file with more visible compression. Good for thumbnails and quick previews.';
  if (value <= 70) return 'A compact result for simple graphics and images where file size matters most.';
  if (value <= 85) return 'Recommended balance of visual quality and file size for most photos.';
  return 'High quality for detailed photos or fine text. The WebP file will usually be larger.';
}

function mapImageError(error: unknown): { title: string; message: string } {
  const code = error instanceof ImageConversionError ? error.code : '';
  switch (code) {
    case 'WEBP_UNSUPPORTED':
      return {
        title: "Your browser can't create WebP images",
        message:
          'This browser does not support WebP encoding in canvas. Open this page in a current version of Chrome, Edge, Firefox, or Safari, then try again.',
      };
    case 'DECODE_FAILED':
      return {
        title: "This image couldn't be read",
        message:
          "The file doesn't appear to be a valid JPG or PNG image, or it may be damaged. Try another image or re-export it from the original app.",
      };
    case 'CANVAS_UNAVAILABLE':
      return {
        title: "Your browser couldn't prepare the image",
        message:
          'A drawing canvas could not be created, which can happen when the image is very large or browser memory is low. Try a smaller image or close other tabs and retry.',
      };
    default:
      return {
        title: "The WebP image couldn't be created",
        message:
          'The conversion stopped before a WebP file was produced. Try again with a lower quality setting, a smaller image, or a different browser.',
      };
  }
}

export function initImageToWebp(): void {
  const root = $optional<HTMLElement>('[data-webp-converter]');
  if (!root) return;

  const dropzoneEl = $<HTMLElement>('[data-dropzone]', root);
  const fileInput = $<HTMLInputElement>('[data-file-input]', root);
  const fileCard = $<HTMLElement>('[data-file-card]', root);
  const fileNameEl = $<HTMLElement>('[data-file-name]', root);
  const fileMetaEl = $<HTMLElement>('[data-file-meta]', root);
  const clearFileButton = $<HTMLButtonElement>('[data-clear-file]', root);
  const warningBox = $optional<HTMLElement>('[data-warning]', root);
  const previewPanel = $<HTMLElement>('[data-preview]', root);
  const previewGrid = $optional<HTMLElement>('[data-preview-grid]', root);
  const originalPreview = $<HTMLImageElement>('[data-original-preview]', root);
  const originalCaption = $optional<HTMLElement>('[data-original-caption]', root);
  const resultPreviewFigure = $<HTMLElement>('[data-result-preview]', root);
  const webpPreview = $<HTMLImageElement>('[data-webp-preview]', root);
  const resultCaption = $optional<HTMLElement>('[data-result-caption]', root);
  const qualityInput = $<HTMLInputElement>('[data-quality]', root);
  const qualityValue = $optional<HTMLOutputElement>('[data-quality-value]', root);
  const qualityHintEl = $optional<HTMLElement>('[data-quality-hint]', root);
  const convertButton = $<HTMLButtonElement>('[data-convert]', root);
  const cancelButton = $<HTMLButtonElement>('[data-cancel]', root);
  const actionRow = $optional<HTMLElement>('[data-action-row]', root);
  const resultPanel = $<HTMLElement>('[data-result]', root);
  const resultHeading = $optional<HTMLElement>('[data-result-heading]', root);
  const resultSummary = $optional<HTMLElement>('[data-result-summary]', root);
  const downloadLink = $<HTMLAnchorElement>('[data-download]', root);
  const anotherButton = $<HTMLButtonElement>('[data-convert-another]', root);

  const feedback = new Feedback(root);
  let dropzone: DropzoneController;
  let selectedFile: File | null = null;
  let originalUrl: string | null = null;
  let resultUrl: string | null = null;
  let state: UiState = 'idle';
  let loadSeq = 0;
  let jobToken = 0;
  let activeWorker: Worker | null = null;
  let webpSupport: boolean | null = null;

  const getQuality = (): number => {
    const parsed = Number.parseInt(qualityInput.value, 10);
    if (!Number.isFinite(parsed)) return 80;
    return Math.min(100, Math.max(10, parsed));
  };

  const updateQualityUi = (): void => {
    const quality = getQuality();
    if (qualityValue) qualityValue.textContent = `${quality}%`;
    if (qualityHintEl) qualityHintEl.textContent = qualityHint(quality);
    qualityInput.style.setProperty('--range-progress', `${((quality - 10) / 90) * 100}%`);
  };

  const stopWorker = (): void => {
    if (activeWorker) {
      activeWorker.terminate();
      activeWorker = null;
    }
  };

  const renderState = (): void => {
    const busy = state === 'converting';
    const loading = state === 'loading';
    dropzone.setDisabled(busy || loading);
    qualityInput.disabled = busy || loading;
    clearFileButton.disabled = busy || loading || !selectedFile;
    convertButton.disabled = !(state === 'ready' && Boolean(selectedFile));
    setHidden(convertButton, busy || state === 'done');
    setHidden(cancelButton, !busy);
    if (actionRow) setHidden(actionRow, state === 'done');
  };

  const clearResult = (): void => {
    if (resultUrl) {
      safeRevokeObjectUrl(resultUrl);
      resultUrl = null;
    }
    downloadLink.removeAttribute('href');
    webpPreview.removeAttribute('src');
    setHidden(resultPreviewFigure, true);
    previewGrid?.classList.add('preview-grid--single');
    setHidden(resultPanel, true);
  };

  const clearOriginalPreview = (): void => {
    if (originalUrl) {
      safeRevokeObjectUrl(originalUrl);
      originalUrl = null;
    }
    originalPreview.removeAttribute('src');
    setHidden(previewPanel, true);
    setHidden(resultPreviewFigure, true);
  };

  const hideFileCard = (): void => {
    setHidden(fileCard, true);
    setText(fileNameEl, '');
    setText(fileMetaEl, '');
  };

  const resetAll = (focusDropzone = false): void => {
    loadSeq += 1;
    jobToken += 1;
    stopWorker();
    clearResult();
    clearOriginalPreview();
    selectedFile = null;
    state = 'idle';
    hideFileCard();
    if (warningBox) setHidden(warningBox, true);
    dropzone.reset();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    renderState();
    if (focusDropzone) fileInput.focus();
  };

  const loadPreview = (url: string): Promise<{ width: number; height: number }> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error('IMAGE_DECODE_FAILED'));
      image.src = url;
    });

  const handleFile = async (file: File): Promise<void> => {
    if (state === 'converting' || state === 'loading') return;

    const validationError = validateSelectedFile(file, {
      extensions: ['.jpg', '.jpeg', '.png'],
      mimeTypes: ['image/jpeg', 'image/png'],
      label: 'a JPG or PNG image (.jpg, .jpeg, .png)',
    });
    if (validationError) {
      feedback.showError('File not supported', validationError);
      announce(validationError);
      return;
    }

    const seq = ++loadSeq;
    clearResult();
    clearOriginalPreview();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    selectedFile = null;
    state = 'loading';
    setText(fileNameEl, file.name);
    setText(fileMetaEl, `${formatBytes(file.size)} · Reading image…`);
    setHidden(fileCard, false);
    if (warningBox) setHidden(warningBox, true);
    renderState();

    const nextUrl = URL.createObjectURL(file);
    try {
      const { width, height } = await loadPreview(nextUrl);
      if (seq !== loadSeq) {
        safeRevokeObjectUrl(nextUrl);
        return;
      }
      if (!width || !height) throw new Error('IMAGE_DECODE_FAILED');

      originalUrl = nextUrl;
      selectedFile = file;
      state = 'ready';

      const format = imageFormatLabel(file);
      originalPreview.src = nextUrl;
      originalPreview.alt = `Preview of the original ${format} image: ${file.name}`;
      if (originalCaption) {
        originalCaption.textContent = `Original · ${format} · ${width.toLocaleString('en-US')} × ${height.toLocaleString('en-US')} px · ${formatBytes(file.size)}`;
      }
      setHidden(resultPreviewFigure, true);
      setHidden(previewPanel, false);
      setText(fileMetaEl, `${formatBytes(file.size)} · ${width.toLocaleString('en-US')} × ${height.toLocaleString('en-US')} px · ${format}`);

      const isLarge = file.size > LARGE_FILE_BYTES || width * height > LARGE_PIXEL_COUNT;
      if (warningBox) {
        if (isLarge) {
          warningBox.textContent = `Large image (${width.toLocaleString('en-US')} × ${height.toLocaleString('en-US')} px, ${formatBytes(file.size)}): converting very large images can be slow or run out of memory on devices with limited free RAM. If it fails, try a smaller image.`;
          setHidden(warningBox, false);
        } else {
          setHidden(warningBox, true);
        }
      }

      renderState();
      announce(`${file.name} is ready to convert. Adjust the quality slider if you like, then select Convert to WebP.`);
    } catch {
      safeRevokeObjectUrl(nextUrl);
      if (seq !== loadSeq) return;
      selectedFile = null;
      state = 'idle';
      hideFileCard();
      feedback.showError(
        "This image couldn't be opened",
        "The file doesn't appear to be a valid JPG or PNG image, or it may be damaged. Try another image or re-export it from the original app.",
      );
      renderState();
    }
  };

  const convertInWorker = (file: File, quality: number, token: number): Promise<ImageConversionResult> =>
    new Promise((resolve, reject) => {
      let worker: Worker;
      try {
        worker = new Worker(new URL('../../workers/image-to-webp.worker.ts', import.meta.url), { type: 'module' });
      } catch {
        reject(new ImageConversionError('FALLBACK_REQUIRED', 'A background worker could not be created.'));
        return;
      }
      activeWorker = worker;
      let settled = false;

      const finish = () => {
        if (activeWorker === worker) activeWorker = null;
        worker.terminate();
      };

      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        if (settled) return;
        settled = true;
        finish();
        if (token !== jobToken) {
          reject(new CancelledError());
          return;
        }
        const data = event.data;
        if (data.type === 'done') {
          resolve({ blob: data.blob, width: data.width, height: data.height, mime: data.mime });
        } else {
          reject(new ImageConversionError(data.code || 'UNKNOWN', data.message || 'Image conversion failed.'));
        }
      };

      worker.onerror = (event) => {
        if (settled) return;
        settled = true;
        event.preventDefault();
        finish();
        reject(new ImageConversionError('FALLBACK_REQUIRED', 'The background image converter stopped before it could start.'));
      };

      worker.postMessage({ file, quality });
    });

  const handleConvert = async (): Promise<void> => {
    if (!selectedFile || state !== 'ready') return;
    const fileForJob = selectedFile;
    const quality = getQuality() / 100;

    if (webpSupport === null) webpSupport = canEncodeWebp();
    if (!webpSupport) {
      const message =
        "This browser doesn't support WebP encoding in canvas. Open this page in a current version of Chrome, Edge, Firefox, or Safari, then try again.";
      feedback.showError("Your browser can't create WebP images", message);
      announce(message);
      return;
    }

    clearResult();
    feedback.clearError();
    feedback.clearStatus();
    const token = ++jobToken;
    state = 'converting';
    renderState();
    feedback.startProgress({
      label: 'Converting image to WebP…',
      note: 'Compressing the image on this device. Large photos can take a few seconds.',
      indeterminate: true,
    });
    announce('Converting image to WebP…');

    let result: ImageConversionResult | null = null;
    let lastError: unknown = null;

    if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
      try {
        result = await convertInWorker(fileForJob, quality, token);
      } catch (error) {
        if (isCancelledError(error) || token !== jobToken) return;
        lastError = error;
      }
    }

    if (!result && token === jobToken) {
      try {
        result = await convertImageOnMainThread(fileForJob, quality);
      } catch (error) {
        if (token !== jobToken) return;
        lastError = error;
      }
    }

    if (token !== jobToken) return;

    if (!result) {
      state = 'ready';
      feedback.hideProgress();
      const mapped = mapImageError(lastError);
      feedback.showError(mapped.title, mapped.message);
      announce(`${mapped.title}. ${mapped.message}`);
      renderState();
      return;
    }

    resultUrl = URL.createObjectURL(result.blob);
    state = 'done';
    feedback.updateProgress(100);
    feedback.hideProgress();
    renderState();

    const filename = `${sanitizeBaseName(fileForJob.name)}.webp`;
    downloadLink.href = resultUrl;
    downloadLink.download = filename;

    webpPreview.src = resultUrl;
    webpPreview.alt = `Preview of the converted WebP image: ${filename}`;
    if (resultCaption) {
      resultCaption.textContent = `WebP · ${result.width.toLocaleString('en-US')} × ${result.height.toLocaleString('en-US')} px · ${formatBytes(result.blob.size)}`;
    }
    setHidden(resultPreviewFigure, false);
    previewGrid?.classList.remove('preview-grid--single');

    const difference = percentDifference(fileForJob.size, result.blob.size);
    let sizeNote: string;
    if (difference > 0) {
      sizeNote = `${difference}% smaller than the original (${formatBytes(fileForJob.size)}).`;
    } else if (difference === 0) {
      sizeNote = `About the same size as the original (${formatBytes(fileForJob.size)}).`;
    } else {
      sizeNote = `${Math.abs(difference)}% larger than the original (${formatBytes(fileForJob.size)}). Try a lower quality if you need a smaller file.`;
    }
    setText(resultSummary, `${formatBytes(result.blob.size)} — ${sizeNote}`);

    setHidden(resultPanel, false);
    focusResultHeading(resultHeading);
    announce(`Conversion complete. WebP image ready: ${formatBytes(result.blob.size)}.`);
  };

  const handleCancel = (): void => {
    if (state !== 'converting') return;
    jobToken += 1;
    stopWorker();
    state = 'ready';
    feedback.hideProgress();
    feedback.clearError();
    feedback.showStatus(
      'Conversion cancelled. Your image is still selected, so you can try again or change the quality.',
      'info',
    );
    renderState();
    announce('Conversion cancelled.');
  };

  const invalidateResultIfNeeded = (): void => {
    if (state !== 'done') return;
    clearResult();
    state = 'ready';
    renderState();
    announce('Quality changed. Select Convert to WebP to create a new download.');
  };

  dropzone = bindDropzone(dropzoneEl, fileInput, (file) => {
    void handleFile(file);
  });

  convertButton.addEventListener('click', () => {
    void handleConvert();
  });
  cancelButton.addEventListener('click', handleCancel);
  clearFileButton.addEventListener('click', () => resetAll(true));
  anotherButton.addEventListener('click', () => {
    resetAll(true);
    announce('Ready for another image. Your quality setting was kept.');
  });

  qualityInput.addEventListener('input', () => {
    updateQualityUi();
    feedback.clearError();
    invalidateResultIfNeeded();
  });

  updateQualityUi();
  renderState();

  window.addEventListener(
    'pagehide',
    () => {
      loadSeq += 1;
      jobToken += 1;
      stopWorker();
      if (originalUrl) safeRevokeObjectUrl(originalUrl);
      if (resultUrl) safeRevokeObjectUrl(resultUrl);
    },
    { once: true },
  );
}
