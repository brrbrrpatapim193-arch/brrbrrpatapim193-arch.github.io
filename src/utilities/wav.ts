export interface WavInfo {
  durationSeconds: number | null;
  sampleRate: number;
  channels: number;
  bitDepth: number;
  formatCode: number;
  formatLabel: string;
  dataBytes: number | null;
  byteRate: number;
}

export class WavParseError extends Error {
  code: 'NOT_WAV' | 'INCOMPLETE';

  constructor(code: 'NOT_WAV' | 'INCOMPLETE', message: string) {
    super(message);
    this.name = 'WavParseError';
    this.code = code;
  }
}

const FORMAT_LABELS: Record<number, string> = {
  1: 'PCM',
  2: 'Microsoft ADPCM',
  3: 'IEEE float',
  6: 'A-law',
  7: 'μ-law',
  17: 'IMA ADPCM',
  0xfffe: 'WAVE_FORMAT_EXTENSIBLE',
};

function readAscii(view: DataView, offset: number, length: number): string {
  let text = '';
  for (let index = 0; index < length; index += 1) {
    text += String.fromCharCode(view.getUint8(offset + index));
  }
  return text;
}

/**
 * Read the RIFF/WAVE header from the first bytes of a WAV file. The buffer
 * only needs to contain the header chunks; the data chunk may be truncated.
 */
export function parseWavInfo(buffer: ArrayBuffer): WavInfo {
  if (buffer.byteLength < 12) {
    throw new WavParseError('NOT_WAV', 'This file is too small to be a WAV audio file.');
  }
  const view = new DataView(buffer);
  if (readAscii(view, 0, 4) !== 'RIFF' || readAscii(view, 8, 4) !== 'WAVE') {
    throw new WavParseError('NOT_WAV', "This file doesn't have a valid WAV (RIFF/WAVE) header.");
  }

  let fmt: { formatCode: number; channels: number; sampleRate: number; byteRate: number; bitDepth: number } | null =
    null;
  let dataBytes: number | null = null;
  let offset = 12;

  while (offset + 8 <= buffer.byteLength) {
    const chunkId = readAscii(view, offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    const chunkStart = offset + 8;

    if (chunkId === 'fmt ') {
      if (chunkStart + 16 > buffer.byteLength) {
        throw new WavParseError('INCOMPLETE', 'The WAV format header is incomplete or damaged.');
      }
      fmt = {
        formatCode: view.getUint16(chunkStart, true),
        channels: view.getUint16(chunkStart + 2, true),
        sampleRate: view.getUint32(chunkStart + 4, true),
        byteRate: view.getUint32(chunkStart + 8, true),
        bitDepth: view.getUint16(chunkStart + 14, true),
      };
    } else if (chunkId === 'data') {
      dataBytes = chunkSize;
      // The data chunk is usually last; once fmt is known we can stop.
      if (fmt) break;
    }

    // Chunks are word-aligned: an odd-sized chunk has one padding byte.
    const nextOffset = chunkStart + chunkSize + (chunkSize % 2);
    if (nextOffset <= offset) break;
    offset = nextOffset;
  }

  if (!fmt || !fmt.channels || !fmt.sampleRate) {
    throw new WavParseError('INCOMPLETE', "This WAV file is missing its audio format information and can't be read.");
  }

  const durationSeconds =
    dataBytes !== null && fmt.byteRate > 0 ? dataBytes / fmt.byteRate : null;

  return {
    durationSeconds,
    sampleRate: fmt.sampleRate,
    channels: fmt.channels,
    bitDepth: fmt.bitDepth,
    formatCode: fmt.formatCode,
    formatLabel: FORMAT_LABELS[fmt.formatCode] || `Format 0x${fmt.formatCode.toString(16)}`,
    dataBytes,
    byteRate: fmt.byteRate,
  };
}
