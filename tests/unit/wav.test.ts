import { describe, expect, it } from 'vitest';
import { WavParseError, parseWavInfo } from '../../src/utilities/wav';

function buildWav(options: {
  channels?: number;
  sampleRate?: number;
  bitDepth?: number;
  seconds?: number;
  formatCode?: number;
  extraChunk?: boolean;
}): ArrayBuffer {
  const channels = options.channels ?? 2;
  const sampleRate = options.sampleRate ?? 44100;
  const bitDepth = options.bitDepth ?? 16;
  const seconds = options.seconds ?? 2;
  const formatCode = options.formatCode ?? 1;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = Math.floor(seconds * byteRate);
  const extraChunkSize = options.extraChunk ? 8 + 5 + 1 : 0; // odd-sized LIST chunk plus pad byte
  const totalSize = 12 + (8 + 16) + extraChunkSize + (8 + dataSize);
  const buffer = new ArrayBuffer(totalSize);
  const view = new DataView(buffer);
  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, totalSize - 8, true);
  writeAscii(8, 'WAVE');
  let offset = 12;

  if (options.extraChunk) {
    writeAscii(offset, 'LIST');
    view.setUint32(offset + 4, 5, true);
    writeAscii(offset + 8, 'INFOx');
    offset += 8 + 5 + 1;
  }

  writeAscii(offset, 'fmt ');
  view.setUint32(offset + 4, 16, true);
  view.setUint16(offset + 8, formatCode, true);
  view.setUint16(offset + 10, channels, true);
  view.setUint32(offset + 12, sampleRate, true);
  view.setUint32(offset + 16, byteRate, true);
  view.setUint16(offset + 20, blockAlign, true);
  view.setUint16(offset + 22, bitDepth, true);
  offset += 24;

  writeAscii(offset, 'data');
  view.setUint32(offset + 4, dataSize, true);
  return buffer;
}

describe('parseWavInfo', () => {
  it('reads a standard 16-bit stereo 44.1 kHz WAV header', () => {
    const info = parseWavInfo(buildWav({}));
    expect(info.sampleRate).toBe(44100);
    expect(info.channels).toBe(2);
    expect(info.bitDepth).toBe(16);
    expect(info.formatCode).toBe(1);
    expect(info.formatLabel).toBe('PCM');
    expect(info.durationSeconds).toBeCloseTo(2, 5);
  });

  it('reads 8 kHz mono 16-bit audio', () => {
    const info = parseWavInfo(buildWav({ channels: 1, sampleRate: 8000, bitDepth: 16, seconds: 1 }));
    expect(info.channels).toBe(1);
    expect(info.sampleRate).toBe(8000);
    expect(info.durationSeconds).toBeCloseTo(1, 5);
  });

  it('supports IEEE float and WAVE_FORMAT_EXTENSIBLE', () => {
    const floatInfo = parseWavInfo(buildWav({ formatCode: 3, bitDepth: 32, seconds: 0.5 }));
    expect(floatInfo.formatLabel).toBe('IEEE float');
    expect(floatInfo.bitDepth).toBe(32);
    expect(floatInfo.durationSeconds).toBeCloseTo(0.5, 5);

    const extInfo = parseWavInfo(buildWav({ formatCode: 0xfffe, bitDepth: 24, sampleRate: 48000, seconds: 0.25 }));
    expect(extInfo.formatLabel).toBe('WAVE_FORMAT_EXTENSIBLE');
    expect(extInfo.bitDepth).toBe(24);
    expect(extInfo.durationSeconds).toBeCloseTo(0.25, 5);
  });

  it('handles an odd-sized chunk before fmt/data', () => {
    const info = parseWavInfo(buildWav({ extraChunk: true }));
    expect(info.sampleRate).toBe(44100);
    expect(info.durationSeconds).toBeCloseTo(2, 5);
  });

  it('accepts a truncated buffer that still contains the headers', () => {
    const full = buildWav({ seconds: 2 });
    const headerOnly = full.slice(0, 44);
    const info = parseWavInfo(headerOnly);
    expect(info.durationSeconds).toBeCloseTo(2, 5);
  });

  it('rejects non-WAV data', () => {
    const bytes = new TextEncoder().encode('This is definitely not a WAV recording.');
    expect(() => parseWavInfo(bytes.buffer)).toThrowError(WavParseError);
    try {
      parseWavInfo(bytes.buffer);
    } catch (error) {
      expect((error as WavParseError).code).toBe('NOT_WAV');
    }
  });

  it('rejects incomplete headers', () => {
    const tiny = new Uint8Array([1, 2, 3]).buffer;
    expect(() => parseWavInfo(tiny)).toThrowError(/too small/i);

    const header = new Uint8Array(44);
    header.set(new TextEncoder().encode('RIFF'), 0);
    header.set(new TextEncoder().encode('WAVE'), 8);
    header.set(new TextEncoder().encode('data'), 12);
    expect(() => parseWavInfo(header.buffer)).toThrowError(/missing its audio format/i);
  });
});
