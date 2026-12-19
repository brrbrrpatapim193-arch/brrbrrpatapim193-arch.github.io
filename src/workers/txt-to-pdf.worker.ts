import { buildTextPdf, TextPdfError, type TextPdfOptions } from '../converters/txt-to-pdf/pdf-builder';

interface TxtToPdfRequest {
  text: string;
  options: TextPdfOptions;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<TxtToPdfRequest>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

workerScope.onmessage = async (event: MessageEvent<TxtToPdfRequest>) => {
  const { text, options } = event.data;
  try {
    const result = await buildTextPdf(text, options);
    const buffer = result.bytes.buffer.slice(
      result.bytes.byteOffset,
      result.bytes.byteOffset + result.bytes.byteLength,
    ) as ArrayBuffer;
    workerScope.postMessage(
      {
        type: 'done',
        buffer,
        pageCount: result.pageCount,
        wordCount: result.wordCount,
        characterCount: result.characterCount,
        lineCount: result.lineCount,
      },
      [buffer],
    );
  } catch (error) {
    if (error instanceof TextPdfError) {
      workerScope.postMessage({
        type: 'error',
        code: error.code,
        message: error.message,
        characters: error.characters ?? [],
      });
    } else {
      workerScope.postMessage({
        type: 'error',
        code: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'Unknown PDF generation error',
        characters: [],
      });
    }
  }
};
