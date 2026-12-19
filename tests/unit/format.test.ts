import { describe, expect, it } from 'vitest';
import {
  countCharacters,
  countWords,
  estimateMp3SizeBytes,
  formatBytes,
  formatDuration,
  parseBitrateKbps,
  percentDifference,
  sanitizeBaseName,
} from '../../src/utilities/format';

describe('format utilities', () => {
  it('formats byte counts with readable binary units', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1.00 KB');
    expect(formatBytes(1536)).toBe('1.50 KB');
    expect(formatBytes(1024 * 1024 * 5.5)).toBe('5.50 MB');
    expect(formatBytes(1024 * 1024 * 150)).toBe('150 MB');
  });

  it('formats durations as m:ss and h:mm:ss', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(Number.NaN)).toBe('0:00');
    expect(formatDuration(3.2)).toBe('0:03');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });

  it('estimates constant-bitrate MP3 sizes', () => {
    const fourMinutesAt192 = estimateMp3SizeBytes(240, 192);
    expect(fourMinutesAt192).toBe(5_760_000);
    expect(formatBytes(fourMinutesAt192)).toBe('5.49 MB');
    expect(estimateMp3SizeBytes(240, 128)).toBe(3_840_000);
    expect(estimateMp3SizeBytes(240, 320)).toBe(9_600_000);
    expect(estimateMp3SizeBytes(0, 192)).toBe(0);
    expect(estimateMp3SizeBytes(10, 0)).toBe(0);
  });

  it('sanitizes base filenames for downloads', () => {
    expect(sanitizeBaseName('My Video (final).mp4')).toBe('My Video (final)');
    expect(sanitizeBaseName('report.final.pdf')).toBe('report.final');
    expect(sanitizeBaseName('bad/name:here?.mp4')).toBe('bad-name-here-');
    expect(sanitizeBaseName('....mp4')).toBe('file');
    expect(sanitizeBaseName('   ')).toBe('file');
  });

  it('counts words and user-perceived characters', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('  one   two\nthree ')).toBe(3);
    expect(countCharacters('abc')).toBe(3);
    expect(countCharacters('a😀b')).toBe(3);
  });

  it('parses bitrates with a safe fallback', () => {
    expect(parseBitrateKbps('320')).toBe(320);
    expect(parseBitrateKbps(128)).toBe(128);
    expect(parseBitrateKbps('nonsense')).toBe(192);
    expect(parseBitrateKbps(null, 96)).toBe(96);
  });

  it('computes percentage size differences in both directions', () => {
    expect(percentDifference(1000, 500)).toBe(50);
    expect(percentDifference(1000, 1000)).toBe(0);
    expect(percentDifference(1000, 1250)).toBe(-25);
    expect(percentDifference(0, 100)).toBe(0);
  });
});
