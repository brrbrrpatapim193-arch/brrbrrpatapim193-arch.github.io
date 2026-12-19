export interface ImageConversionResult {
  blob: Blob;
  width: number;
  height: number;
  mime: string;
}

export class ImageConversionError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ImageConversionError';
    this.code = code;
  }
}

/**
 * Convert an image inside a Web Worker using OffscreenCanvas. Throws
 * FALLBACK_REQUIRED when the worker environment cannot decode/draw images.
 */
export async function convertImageWithOffscreenCanvas(file: Blob, quality: number): Promise<ImageConversionResult> {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') {
    throw new ImageConversionError('FALLBACK_REQUIRED', 'OffscreenCanvas is not available in this browser.');
  }

  let bitmap: ImageBitmap;
  try {
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    } catch {
      bitmap = await createImageBitmap(file);
    }
  } catch {
    throw new ImageConversionError('DECODE_FAILED', 'The image could not be decoded.');
  }

  try {
    const width = bitmap.width;
    const height = bitmap.height;
    if (!width || !height) {
      throw new ImageConversionError('DECODE_FAILED', 'The image has no usable dimensions.');
    }

    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');
    if (!context) {
      throw new ImageConversionError('FALLBACK_REQUIRED', 'A 2D drawing context is not available.');
    }
    context.drawImage(bitmap, 0, 0, width, height);

    let blob: Blob;
    try {
      blob = await canvas.convertToBlob({ type: 'image/webp', quality });
    } catch {
      throw new ImageConversionError('WEBP_UNSUPPORTED', 'WebP encoding is not supported in this browser.');
    }
    if (blob.type !== 'image/webp') {
      throw new ImageConversionError('WEBP_UNSUPPORTED', 'The browser returned a non-WebP image.');
    }
    if (blob.size === 0) {
      throw new ImageConversionError('EMPTY_OUTPUT', 'The browser produced an empty WebP image.');
    }
    return { blob, width, height, mime: blob.type };
  } finally {
    try {
      bitmap.close();
    } catch {
      // Ignore close errors on older implementations.
    }
  }
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new ImageConversionError('DECODE_FAILED', 'The image could not be decoded.'));
    image.src = url;
  });
}

/** Main-thread fallback for browsers without OffscreenCanvas in workers. */
export async function convertImageOnMainThread(file: Blob, quality: number): Promise<ImageConversionResult> {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(url);
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) {
      throw new ImageConversionError('DECODE_FAILED', 'The image has no usable dimensions.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new ImageConversionError('CANVAS_UNAVAILABLE', 'A 2D drawing context is not available.');
    }
    context.drawImage(image, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new ImageConversionError('ENCODE_FAILED', 'The browser could not encode the image.'));
        },
        'image/webp',
        quality,
      );
    });

    if (blob.type !== 'image/webp') {
      throw new ImageConversionError('WEBP_UNSUPPORTED', 'WebP encoding is not supported in this browser.');
    }
    if (blob.size === 0) {
      throw new ImageConversionError('EMPTY_OUTPUT', 'The browser produced an empty WebP image.');
    }
    return { blob, width, height, mime: blob.type };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Feature check for canvas WebP encoding. */
export function canEncodeWebp(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
}
