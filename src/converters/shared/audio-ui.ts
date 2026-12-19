import { bindDropzone, type DropzoneController } from '../../components/dropzone';
import { Feedback, announce, focusResultHeading } from '../../components/feedback';
import { $, $optional, setHidden, setText } from '../../utilities/dom';
import { isCancelledError, toErrorMessage } from '../../utilities/errors';
import { validateSelectedFile } from '../../utilities/files';
import {
  estimateMp3SizeBytes,
  formatBytes,
  formatDuration,
  parseBitrateKbps,
  sanitizeBaseName,
} from '../../utilities/format';
import { safeRevokeObjectUrl } from '../../utilities/files';
import { AudioConversionEngine, type AudioInputKind } from './audio-engine';

export interface AudioAnalysis {
  /** Short details shown after the file size, e.g. "0:03 · MP4 video". */
  details: string;
  durationSeconds: number | null;
  channels?: 1 | 2;
  sampleRate?: number | null;
  warning?: string | null;
}

export interface AudioConverterPageOptions {
  inputKind: AudioInputKind;
  inputName: string;
  extensions: string[];
  mimeTypes: string[];
  fileLabel: string;
  largeFileBytes: number;
  bitrateName: string;
  analyzeFile: (file: File) => Promise<AudioAnalysis>;
  loadingLabel?: string;
  convertingLabel?: string;
}

type UiState = 'idle' | 'analyzing' | 'ready' | 'converting' | 'done';

export function initAudioConverter(options: AudioConverterPageOptions): void {
  const root = $optional<HTMLElement>('[data-audio-converter]');
  if (!root) return;

  const dropzoneEl = $<HTMLElement>('[data-dropzone]', root);
  const fileInput = $<HTMLInputElement>('[data-file-input]', root);
  const fileCard = $<HTMLElement>('[data-file-card]', root);
  const fileNameEl = $<HTMLElement>('[data-file-name]', root);
  const fileMetaEl = $<HTMLElement>('[data-file-meta]', root);
  const clearFileButton = $<HTMLButtonElement>('[data-clear-file]', root);
  const warningBox = $optional<HTMLElement>('[data-warning]', root);
  const estimateEl = $optional<HTMLElement>('[data-estimate]', root);
  const convertButton = $<HTMLButtonElement>('[data-convert]', root);
  const cancelButton = $<HTMLButtonElement>('[data-cancel]', root);
  const actionRow = $optional<HTMLElement>('[data-action-row]', root);
  const resultPanel = $<HTMLElement>('[data-result]', root);
  const resultHeading = $optional<HTMLElement>('[data-result-heading]', root);
  const resultSummary = $optional<HTMLElement>('[data-result-summary]', root);
  const audioPreview = $optional<HTMLAudioElement>('[data-audio-preview]', root);
  const downloadLink = $<HTMLAnchorElement>('[data-download]', root);
  const anotherButton = $<HTMLButtonElement>('[data-convert-another]', root);
  const radios = Array.from(root.querySelectorAll<HTMLInputElement>(`input[name="${options.bitrateName}"]`));

  const feedback = new Feedback(root);
  const engine = new AudioConversionEngine();
  let dropzone: DropzoneController;
  let selectedFile: File | null = null;
  let analysis: AudioAnalysis | null = null;
  let state: UiState = 'idle';
  let analyzeSeq = 0;
  let resultUrl: string | null = null;

  const selectedBitrate = (): number => {
    const checked = radios.find((radio) => radio.checked);
    return parseBitrateKbps(checked?.value, 192);
  };

  const updateEstimate = (): void => {
    if (!estimateEl) return;
    const bitrate = selectedBitrate();
    const perMinute = formatBytes(estimateMp3SizeBytes(60, bitrate));
    if (analysis?.durationSeconds && analysis.durationSeconds > 0) {
      const estimate = formatBytes(estimateMp3SizeBytes(analysis.durationSeconds, bitrate));
      estimateEl.textContent = `Estimated MP3 size: about ${estimate} at ${bitrate} kbps for ${formatDuration(analysis.durationSeconds)}. Actual size can vary slightly.`;
    } else {
      estimateEl.textContent = `Estimated MP3 size: about ${perMinute} per minute at ${bitrate} kbps. Choose a file for a duration-based estimate.`;
    }
  };

  const clearResult = (): void => {
    if (resultUrl) {
      safeRevokeObjectUrl(resultUrl);
      resultUrl = null;
    }
    if (audioPreview) {
      audioPreview.pause();
      audioPreview.removeAttribute('src');
    }
    downloadLink.removeAttribute('href');
    setHidden(resultPanel, true);
  };

  const renderState = (): void => {
    const busy = state === 'converting';
    const hasReadyFile = state === 'ready' && Boolean(selectedFile);
    dropzone.setDisabled(busy || state === 'analyzing');
    for (const radio of radios) radio.disabled = busy || state === 'analyzing';
    clearFileButton.disabled = busy || state === 'analyzing';
    convertButton.disabled = !hasReadyFile;
    setHidden(convertButton, busy || state === 'done');
    setHidden(cancelButton, !busy);
    if (actionRow) setHidden(actionRow, state === 'done');
    if (warningBox) setHidden(warningBox, !analysis?.warning || state === 'idle' || state === 'analyzing');
  };

  const hideFileCard = (): void => {
    setHidden(fileCard, true);
    setText(fileNameEl, '');
    setText(fileMetaEl, '');
  };

  const resetToIdle = (focusDropzone = false): void => {
    analyzeSeq += 1;
    clearResult();
    selectedFile = null;
    analysis = null;
    state = 'idle';
    hideFileCard();
    if (warningBox) setHidden(warningBox, true);
    dropzone.reset();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    updateEstimate();
    renderState();
    if (focusDropzone) fileInput.focus();
  };

  const handleFile = async (file: File): Promise<void> => {
    if (state === 'converting' || state === 'analyzing') return;
    const validationError = validateSelectedFile(file, {
      extensions: options.extensions,
      mimeTypes: options.mimeTypes,
      label: options.fileLabel,
    });
    if (validationError) {
      feedback.showError('File not supported', validationError);
      announce(validationError);
      return;
    }

    const seq = ++analyzeSeq;
    clearResult();
    feedback.clearError();
    feedback.clearStatus();
    feedback.hideProgress();
    selectedFile = null;
    analysis = null;
    state = 'analyzing';
    setText(fileNameEl, file.name);
    setText(fileMetaEl, `${formatBytes(file.size)} · Reading file details…`);
    setHidden(fileCard, false);
    if (warningBox) setHidden(warningBox, true);
    renderState();

    try {
      const info = await options.analyzeFile(file);
      if (seq !== analyzeSeq) return;
      selectedFile = file;
      analysis = info;
      state = 'ready';
      setText(fileNameEl, file.name);
      setText(fileMetaEl, `${formatBytes(file.size)} · ${info.details}`);
      if (warningBox) {
        if (info.warning) {
          warningBox.textContent = info.warning;
          setHidden(warningBox, false);
        } else {
          setHidden(warningBox, true);
        }
      }
      updateEstimate();
      renderState();
      announce(`${file.name} is ready to convert.`);
    } catch (error) {
      if (seq !== analyzeSeq) return;
      selectedFile = null;
      analysis = null;
      state = 'idle';
      hideFileCard();
      feedback.showError("Couldn't read this file", toErrorMessage(error));
      renderState();
    }
  };

  const handleConvert = async (): Promise<void> => {
    if (!selectedFile || !analysis || state !== 'ready') return;
    const fileForJob = selectedFile;
    const analysisForJob = analysis;
    const bitrate = selectedBitrate();

    clearResult();
    feedback.clearError();
    feedback.clearStatus();
    state = 'converting';
    renderState();

    const loadingLabel = options.loadingLabel || 'Loading the audio engine…';
    const convertingLabel =
      options.convertingLabel || (options.inputKind === 'mp4' ? 'Extracting audio and encoding MP3…' : 'Encoding your MP3…');

    feedback.startProgress({
      label: loadingLabel,
      note: 'The first conversion downloads about 32 MB of engine files. This can take a few seconds; later conversions reuse the loaded engine.',
      indeterminate: true,
    });
    announce(loadingLabel);

    try {
      const blob = await engine.convertToMp3({
        file: fileForJob,
        inputName: options.inputName,
        outputName: 'output.mp3',
        bitrateKbps: bitrate,
        inputKind: options.inputKind,
        channels: analysisForJob.channels,
        sampleRate: analysisForJob.sampleRate,
        onStage: (stage) => {
          if (state !== 'converting') return;
          if (stage === 'loading') {
            feedback.startProgress({
              label: loadingLabel,
              note: 'The first conversion downloads about 32 MB of engine files. This can take a few seconds; later conversions reuse the loaded engine.',
              indeterminate: true,
            });
          } else {
            feedback.startProgress({
              label: convertingLabel,
              note: 'Conversion runs on this device. Larger files and higher bitrates take longer.',
              indeterminate: false,
              value: 0,
            });
            announce(convertingLabel);
          }
        },
        onProgress: (ratio) => {
          if (state !== 'converting') return;
          feedback.updateProgress(ratio * 100);
        },
      });

      if (state !== 'converting') return;
      feedback.updateProgress(100);
      feedback.hideProgress();

      const outputName = `${sanitizeBaseName(fileForJob.name)}.mp3`;
      resultUrl = URL.createObjectURL(blob);
      state = 'done';
      renderState();
      if (audioPreview) audioPreview.src = resultUrl;
      downloadLink.href = resultUrl;
      downloadLink.download = outputName;
      const durationPart =
        analysisForJob.durationSeconds && analysisForJob.durationSeconds > 0
          ? ` · ${formatDuration(analysisForJob.durationSeconds)}`
          : '';
      setText(
        resultSummary,
        `${outputName} · ${formatBytes(blob.size)} · ${bitrate} kbps${durationPart}`,
      );
      setHidden(resultPanel, false);
      focusResultHeading(resultHeading);
      announce('Conversion complete. Your MP3 is ready to download.');
    } catch (error) {
      if (isCancelledError(error) || state !== 'converting') return;
      state = 'ready';
      feedback.showError('Conversion failed', toErrorMessage(error));
      announce(`Conversion failed. ${toErrorMessage(error)}`);
      renderState();
    }
  };

  const handleCancel = (): void => {
    if (state !== 'converting') return;
    state = 'ready';
    engine.cancel();
    feedback.hideProgress();
    feedback.clearError();
    feedback.showStatus(
      'Conversion cancelled. Your file is still selected, so you can try again or pick a different quality.',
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
    announce('Quality changed. Select Convert to MP3 to create a new download.');
  };

  dropzone = bindDropzone(dropzoneEl, fileInput, (file) => {
    void handleFile(file);
  });

  convertButton.addEventListener('click', () => {
    void handleConvert();
  });
  cancelButton.addEventListener('click', handleCancel);
  clearFileButton.addEventListener('click', () => resetToIdle(true));
  anotherButton.addEventListener('click', () => {
    resetToIdle(true);
    announce('Ready for another file. Your quality setting was kept.');
  });

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      updateEstimate();
      feedback.clearError();
      invalidateResultIfNeeded();
    });
  }

  updateEstimate();
  renderState();

  window.addEventListener(
    'pagehide',
    () => {
      analyzeSeq += 1;
      engine.dispose();
      if (resultUrl) safeRevokeObjectUrl(resultUrl);
    },
    { once: true },
  );
}

export function formatSampleRate(sampleRate: number): string {
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) return 'Unknown rate';
  const khz = sampleRate / 1000;
  return `${Number.isInteger(khz) ? khz.toFixed(0) : khz.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} kHz`;
}

export function formatChannels(channels: number): string {
  if (channels === 1) return 'Mono';
  if (channels === 2) return 'Stereo';
  return `${channels} channels`;
}
