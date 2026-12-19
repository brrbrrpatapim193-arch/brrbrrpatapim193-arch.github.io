import mp4ToMp3 from './tools/mp4-to-mp3.mjs';
import pdfToText from './tools/pdf-to-text.mjs';
import wavToMp3 from './tools/wav-to-mp3.mjs';
import txtToPdf from './tools/txt-to-pdf.mjs';
import imageToWebp from './tools/image-to-webp.mjs';

export const TOOL_CONTENT = {
  'mp4-to-mp3': mp4ToMp3,
  'pdf-to-text': pdfToText,
  'wav-to-mp3': wavToMp3,
  'txt-to-pdf': txtToPdf,
  'image-to-webp': imageToWebp,
};
