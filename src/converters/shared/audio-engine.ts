import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { CancelledError, UserFacingError, isCancelledError } from '../../utilities/errors';
import { withBase } from '../../utilities/urls';

export type AudioInputKind = 'mp4' | 'wav';

export interface ConvertAudioOptions {
  file: File;
  inputName: string;
  outputName?: string;
  bitrateKbps: number;
  inputKind: AudioInputKind;
  /** 1 keeps mono recordings mono; 2 downmixes multichannel audio for libmp3lame. */
  channels?: 1 | 2;
  /** Source sample rate when known. Unsupported MP3 rates are resampled to 44.1 kHz. */
  sampleRate?: number | null;
  onStage?: (stage: 'loading' | 'converting') => void;
  onProgress?: (ratio: number) => void;
}

// MPEG-2/2.5 sample rates (below 32 kHz) cap the available MP3 bitrates, which
// would silently clamp a requested 192–320 kbps stream. Resampling everything
// except 44.1/48 kHz to 44.1 kHz keeps every quality option accurate.
const MP3_PASSTHROUGH_RATES = new Set([44100, 48000]);

export function classifyFfmpegError(logs: string, inputKind: AudioInputKind): UserFacingError {
  const text = logs || '';

  if (/matches no streams|does not contain any stream|Output file .* does not contain any stream/i.test(text)) {
    return new UserFacingError(
      'NO_AUDIO',
      inputKind === 'mp4'
        ? "This video doesn't contain an audio track, so there's nothing to convert to MP3. If you expected sound, check that the video wasn't recorded muted."
        : "This WAV file doesn't contain an audio stream that can be converted.",
    );
  }

  if (/Invalid data found when processing input|moov atom not found|could not find codec parameters|Error demuxing/i.test(text)) {
    return new UserFacingError(
      'INVALID_MEDIA',
      inputKind === 'mp4'
        ? "This file couldn't be read as an MP4 video. It may be damaged, incomplete, or saved with an unusual container."
        : "This file couldn't be read as a valid WAV recording. It may be damaged or incomplete.",
    );
  }

  if (/Cannot allocate memory|out of memory|memory access out of bounds|No space left on device|abort\(/i.test(text)) {
    return new UserFacingError(
      'OUT_OF_MEMORY',
      "The browser ran out of memory while converting this file. Try a shorter recording, a lower bitrate, or a device with more free memory.",
    );
  }

  if (/Error while opening encoder|Error initializing output stream|Encoder .* not found|libmp3lame/i.test(text)) {
    return new UserFacingError(
      'ENCODER_ERROR',
      "The audio in this file couldn't be encoded as MP3. It may be damaged or use an unusual audio format. Try a different file, or re-export this one first.",
    );
  }

  if (/Permission denied|Error opening input|No such file or directory/i.test(text)) {
    return new UserFacingError(
      'INPUT_ERROR',
      "The file couldn't be opened for conversion. Try choosing it again from your device.",
    );
  }

  return new UserFacingError(
    'CONVERSION_FAILED',
    "The conversion stopped before an MP3 could be created. Try again, or choose a smaller or different file.",
  );
}

/**
 * Shared FFmpeg.wasm engine for MP4 -> MP3 and WAV -> MP3.
 * The FFmpeg wrapper is imported lazily, so unrelated pages never download it.
 */
export class AudioConversionEngine {
  private ffmpeg: FFmpeg | null = null;
  private loadPromise: Promise<FFmpeg> | null = null;
  private token = 0;
  private loadToken = 0;
  private busy = false;

  get isLoaded(): boolean {
    return Boolean(this.ffmpeg?.loaded);
  }

  async convertToMp3(options: ConvertAudioOptions): Promise<Blob> {
    if (this.busy) {
      throw new UserFacingError('BUSY', 'A conversion is already running. Wait for it to finish or cancel it first.');
    }
    this.busy = true;
    const token = ++this.token;
    const inputName = options.inputName;
    const outputName = options.outputName || 'output.mp3';
    const logs: string[] = [];
    let ffmpeg: FFmpeg | null = null;
    let progressHandler: ((event: { progress: number }) => void) | null = null;
    let logHandler: ((event: { message: string }) => void) | null = null;

    try {
      if (!this.ffmpeg?.loaded) options.onStage?.('loading');
      ffmpeg = await this.ensureLoaded();
      if (token !== this.token) throw new CancelledError();

      progressHandler = ({ progress }: { progress: number }) => {
        if (token !== this.token) return;
        if (Number.isFinite(progress)) {
          options.onProgress?.(Math.min(0.99, Math.max(0, progress)));
        }
      };
      logHandler = ({ message }: { message: string }) => {
        if (token !== this.token) return;
        logs.push(message);
        if (logs.length > 250) logs.shift();
      };
      ffmpeg.on('progress', progressHandler);
      ffmpeg.on('log', logHandler);

      const inputBytes = new Uint8Array(await options.file.arrayBuffer());
      if (token !== this.token) throw new CancelledError();
      await ffmpeg.writeFile(inputName, inputBytes);
      if (token !== this.token) throw new CancelledError();

      options.onStage?.('converting');
      options.onProgress?.(0);

      const args = [
        '-hide_banner',
        '-nostdin',
        '-y',
        '-i',
        inputName,
        '-vn',
        '-map',
        '0:a:0',
        '-c:a',
        'libmp3lame',
        '-b:a',
        `${options.bitrateKbps}k`,
      ];

      const channels = options.channels ?? 2;
      args.push('-ac', String(channels));

      if (
        typeof options.sampleRate === 'number' &&
        options.sampleRate > 0 &&
        !MP3_PASSTHROUGH_RATES.has(options.sampleRate)
      ) {
        args.push('-ar', '44100');
      }

      args.push('-id3v2_version', '3', outputName);

      const exitCode = await ffmpeg.exec(args);
      if (token !== this.token) throw new CancelledError();

      if (exitCode !== 0) {
        throw classifyFfmpegError(logs.join('\n'), options.inputKind);
      }

      const data = await ffmpeg.readFile(outputName);
      if (token !== this.token) throw new CancelledError();

      if (!(data instanceof Uint8Array) || data.byteLength === 0) {
        throw new UserFacingError(
          'EMPTY_OUTPUT',
          'The converter finished but produced an empty file. The audio track may be damaged or silent in an unsupported format.',
        );
      }

      const copy = new Uint8Array(data.byteLength);
      copy.set(data);
      return new Blob([copy.buffer], { type: 'audio/mpeg' });
    } catch (error) {
      if (token !== this.token || isCancelledError(error)) {
        throw new CancelledError();
      }
      if (error instanceof UserFacingError) throw error;

      // A crashed or wedged worker cannot be reused safely; reset it for the next attempt.
      this.resetInstance();
      throw new UserFacingError(
        'ENGINE_CRASHED',
        "The conversion stopped unexpectedly. The file may be too large for this device's available memory, or the browser closed the conversion engine. Try a smaller file, or try again.",
      );
    } finally {
      if (token === this.token) {
        this.busy = false;
        const active = this.ffmpeg;
        if (active && active.loaded) {
          if (progressHandler) active.off('progress', progressHandler);
          if (logHandler) active.off('log', logHandler);
          await Promise.allSettled([active.deleteFile(inputName), active.deleteFile(outputName)]);
        }
      }
    }
  }

  /** Stop the active conversion and terminate the FFmpeg worker. */
  cancel(): void {
    this.token += 1;
    this.loadToken += 1;
    this.busy = false;
    this.loadPromise = null;
    const instance = this.ffmpeg;
    this.ffmpeg = null;
    if (instance) {
      try {
        instance.terminate();
      } catch {
        // Terminating an already-stopped worker is harmless.
      }
    }
  }

  dispose(): void {
    this.cancel();
  }

  private resetInstance(): void {
    const instance = this.ffmpeg;
    this.ffmpeg = null;
    this.loadPromise = null;
    if (instance) {
      try {
        instance.terminate();
      } catch {
        // Ignore termination errors.
      }
    }
  }

  private ensureLoaded(): Promise<FFmpeg> {
    if (this.ffmpeg?.loaded) return Promise.resolve(this.ffmpeg);
    if (this.loadPromise) return this.loadPromise;

    const loadId = this.loadToken;
    this.loadPromise = (async () => {
      const { FFmpeg: FFmpegClass } = await import('@ffmpeg/ffmpeg');
      if (loadId !== this.loadToken) throw new CancelledError();

      const instance = new FFmpegClass();
      const vendorBase = new URL(withBase('vendor/ffmpeg/'), window.location.href).href;

      try {
        await instance.load({
          coreURL: `${vendorBase}ffmpeg-core.js`,
          wasmURL: `${vendorBase}ffmpeg-core.wasm`,
        });
      } catch (error) {
        if (loadId === this.loadToken) {
          try {
            instance.terminate();
          } catch {
            // Ignore cleanup errors after a failed load.
          }
        }
        if (loadId !== this.loadToken || isCancelledError(error)) throw new CancelledError();
        throw new UserFacingError(
          'ENGINE_LOAD_FAILED',
          "The audio conversion engine couldn't be loaded. Check your internet connection and reload the page, then try again.",
        );
      }

      if (loadId !== this.loadToken) {
        try {
          instance.terminate();
        } catch {
          // Ignore cleanup errors.
        }
        throw new CancelledError();
      }

      this.ffmpeg = instance;
      return instance;
    })().catch((error) => {
      if (loadId === this.loadToken) this.loadPromise = null;
      throw error;
    });

    return this.loadPromise;
  }
}
