const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** Format a byte count using binary units (1 KB = 1,024 bytes). */
export function formatBytes(bytes: number, decimals?: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = bytes / 1024 ** unitIndex;
  if (unitIndex === 0) return `${Math.round(value)} B`;
  const digits = decimals ?? (value >= 100 ? 0 : value >= 10 ? 1 : 2);
  return `${value.toFixed(digits)} ${BYTE_UNITS[unitIndex]}`;
}

/** Format seconds as m:ss or h:mm:ss. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${ss}`;
  return `${minutes}:${ss}`;
}

/** Estimate an MP3's size in bytes from its duration and constant bitrate. */
export function estimateMp3SizeBytes(durationSeconds: number, bitrateKbps: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  if (!Number.isFinite(bitrateKbps) || bitrateKbps <= 0) return 0;
  return (durationSeconds * bitrateKbps * 1000) / 8;
}

/** Remove path separators and characters that are awkward in download names. */
export function sanitizeBaseName(filename: string): string {
  const withoutExtension = filename.replace(/\.[^.\\/]+$/, '');
  const cleaned = withoutExtension
    // eslint-disable-next-line no-control-regex
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .slice(0, 120)
    .trim();
  return cleaned || 'file';
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/** Count user-perceived characters (Unicode code points) rather than UTF-16 units. */
export function countCharacters(text: string): number {
  return Array.from(text).length;
}

export function parseBitrateKbps(value: string | number | null | undefined, fallback = 192): number {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function percentDifference(originalBytes: number, newBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0 || !Number.isFinite(newBytes)) return 0;
  return Math.round(((originalBytes - newBytes) / originalBytes) * 100);
}
