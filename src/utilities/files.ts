export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function safeRevokeObjectUrl(url: string | null | undefined): void {
  if (url && url.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignoring an already-revoked URL is safe.
    }
  }
}

export function hasAllowedExtension(filename: string, extensions: string[]): boolean {
  const lower = filename.toLowerCase();
  return extensions.some((extension) => lower.endsWith(extension.toLowerCase()));
}

/** Returns a friendly validation error for an empty or obviously wrong file. */
export function validateSelectedFile(
  file: File | null | undefined,
  options: { extensions: string[]; mimeTypes?: string[]; label: string },
): string | null {
  if (!file) return 'No file was selected. Please choose a file and try again.';
  if (file.size === 0) return 'This file is empty. Please choose a file that contains data.';
  const mimeOk = Boolean(file.type && options.mimeTypes?.includes(file.type.toLowerCase()));
  const extensionOk = hasAllowedExtension(file.name, options.extensions);
  if (!mimeOk && !extensionOk) {
    return `That file type isn't supported here. Please choose ${options.label}.`;
  }
  return null;
}
