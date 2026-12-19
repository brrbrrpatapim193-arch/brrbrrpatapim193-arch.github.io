import type { AudioAnalysis } from '../shared/audio-ui';
import { formatChannels, formatSampleRate } from '../shared/audio-ui';
import { UserFacingError } from '../../utilities/errors';
import { formatBytes, formatDuration } from '../../utilities/format';
import { WavParseError, parseWavInfo } from '../../utilities/wav';

/** Uncompressed WAV files grow quickly, so warn earlier than for MP4 files. */
export const WAV_LARGE_FILE_BYTES = 100 * 1024 * 1024;

export async function analyzeWav(file: File): Promise<AudioAnalysis> {
  // The fmt and data chunk headers are normally within the first few hundred bytes.
  const headerSlice = file.slice(0, Math.min(file.size, 1024 * 1024));
  const buffer = await headerSlice.arrayBuffer();

  let info;
  try {
    info = parseWavInfo(buffer);
  } catch (error) {
    if (error instanceof WavParseError && error.code === 'NOT_WAV') {
      throw new UserFacingError(
        'INVALID_WAV',
        "This file doesn't have a valid WAV header. Choose an uncompressed .wav recording, or re-export it from your audio app.",
      );
    }
    throw new UserFacingError(
      'INCOMPLETE_WAV',
      "This WAV file appears to be incomplete or damaged, so its audio can't be read. Try exporting it again.",
    );
  }

  const durationSeconds = info.durationSeconds;
  const details = [
    durationSeconds && durationSeconds > 0 ? formatDuration(durationSeconds) : 'Duration unavailable',
    formatSampleRate(info.sampleRate),
    formatChannels(info.channels),
    `${info.bitDepth ? `${info.bitDepth}-bit ` : ''}${info.formatLabel}`,
  ].join(' · ');

  const warning =
    file.size > WAV_LARGE_FILE_BYTES
      ? `Large file (${formatBytes(file.size)}): WAV audio is uncompressed, so it uses a lot of memory during conversion. If this device has limited free memory, trim the recording or try a computer with more RAM.`
      : null;

  return {
    details,
    durationSeconds: durationSeconds && durationSeconds > 0 ? durationSeconds : null,
    channels: info.channels === 1 ? 1 : 2,
    sampleRate: info.sampleRate,
    warning,
  };
}
