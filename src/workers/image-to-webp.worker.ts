import {
  convertImageWithOffscreenCanvas,
  ImageConversionError,
} from '../converters/image-to-webp/convert-image';

interface ImageWorkerRequest {
  file: File;
  quality: number;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<ImageWorkerRequest>) => void) | null;
  postMessage(message: unknown): void;
};

workerScope.onmessage = async (event: MessageEvent<ImageWorkerRequest>) => {
  const { file, quality } = event.data;
  try {
    const result = await convertImageWithOffscreenCanvas(file, quality);
    workerScope.postMessage({
      type: 'done',
      blob: result.blob,
      width: result.width,
      height: result.height,
      mime: result.mime,
    });
  } catch (error) {
    if (error instanceof ImageConversionError) {
      workerScope.postMessage({ type: 'error', code: error.code, message: error.message });
    } else {
      workerScope.postMessage({
        type: 'error',
        code: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'Unknown image conversion error',
      });
    }
  }
};
