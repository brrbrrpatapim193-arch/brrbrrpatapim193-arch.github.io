import type { AudioAnalysis } from '../shared/audio-ui';
import { formatBytes, formatDuration } from '../../utilities/format';

/** Files above this size are likely to strain browser memory during FFmpeg.wasm conversion. */
export const MP4_LARGE_FILE_BYTES = 150 * 1024 * 1024;

function readVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    let settled = false;

    const finish = (duration: number | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        // Some browsers throw when resetting an unattached media element.
      }
      URL.revokeObjectURL(url);
      resolve(duration);
    };

    const timer = window.setTimeout(() => finish(null), 4000);
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null;
      finish(duration);
    };
    video.onerror = () => finish(null);
    video.src = url;
  });
}

export async function analyzeMp4(file: File): Promise<AudioAnalysis> {
  const durationSeconds = await readVideoDuration(file);
  const warning =
    file.size > MP4_LARGE_FILE_BYTES
      ? `Large file (${formatBytes(file.size)}): browser conversion keeps the video and output in memory, so this MP4 may be slow or fail on devices with limited free memory. If it fails, try a shorter clip or a computer with more RAM.`
      : null;

  return {
    details: durationSeconds ? `${formatDuration(durationSeconds)} · MP4 video` : 'MP4 video · duration unavailable',
    durationSeconds,
    channels: 2,
    sampleRate: null,
    warning,
  };
}
