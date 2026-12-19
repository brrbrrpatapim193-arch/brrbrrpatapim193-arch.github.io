import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Download, Locator, Page } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES_DIR = path.resolve(here, '..', 'fixtures');
export const DOWNLOADS_DIR = path.resolve(here, '..', '..', 'test-results', 'downloads');

export function fixture(name: string): string {
  return path.join(FIXTURES_DIR, name);
}

export async function saveDownload(download: Download, filename: string): Promise<{ filePath: string; buffer: Buffer }> {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
  const filePath = path.join(DOWNLOADS_DIR, filename);
  await download.saveAs(filePath);
  return { filePath, buffer: fs.readFileSync(filePath) };
}

export async function triggerAndSaveDownload(page: Page, trigger: Locator, filename: string): Promise<{ suggested: string; buffer: Buffer; filePath: string }> {
  const [download] = await Promise.all([page.waitForEvent('download'), trigger.click()]);
  const saved = await saveDownload(download, filename);
  return { suggested: download.suggestedFilename(), ...saved };
}

export async function extractPdfText(bytes: Uint8Array): Promise<{ pages: string[]; text: string; numPages: number }> {
  const doc = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(
      content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    page.cleanup();
  }
  const numPages = doc.numPages;
  await doc.loadingTask.destroy();
  return { pages, text: pages.join('\n'), numPages };
}
