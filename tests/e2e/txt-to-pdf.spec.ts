import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { extractPdfText, fixture, triggerAndSaveDownload } from './helpers';

function pageCountFromSummary(summary: string): number {
  const match = /(\d[\d,]*)\s+pages?\s+·/.exec(summary);
  if (!match) throw new Error(`Could not find page count in summary: ${summary}`);
  return Number.parseInt(match[1].replace(/,/g, ''), 10);
}

test.describe('TXT to PDF converter', () => {
  test('accepts uploaded or pasted text, applies layout options, validates characters, and repeats without refresh', async ({ page }) => {
    await page.goto('txt-to-pdf/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('TXT to PDF Converter');
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('input[name="paper-size"][value="a4"]')).toBeChecked();
    await expect(page.locator('[data-font-size]')).toHaveValue('12');
    await expect(page.locator('[data-margin]')).toHaveValue('normal');
    await expect(page.locator('[data-page-numbers]')).toBeChecked();
    await expect(page.locator('[data-text-stats]')).toContainText('0 characters');

    // Empty TXT file.
    await page.locator('#txt-file').setInputFiles(fixture('empty.txt'));
    await expect(page.locator('[data-error]')).toBeVisible();
    await expect(page.locator('[data-error-message]')).toContainText(/empty/i);
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Binary data renamed to .txt.
    await page.locator('#txt-file').setInputFiles({
      name: 'binary.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from([0x48, 0x65, 0x00, 0x6c, 0x6f]),
    });
    await expect(page.locator('[data-error-title]')).toHaveText("This doesn't look like a plain text file");
    await expect(page.locator('[data-error-message]')).toContainText('binary data');

    // Upload a real TXT file.
    await page.locator('#txt-file').setInputFiles(fixture('sample.txt'));
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-file-card]')).toBeVisible();
    await expect(page.locator('[data-file-name]')).toHaveText('sample.txt');
    await expect(page.locator('[data-file-meta]')).toContainText('characters loaded');
    const textarea = page.locator('[data-text-input]');
    await expect(textarea).toHaveValue(/Sample text document/);
    await expect(page.locator('[data-text-stats]')).toContainText('words');
    await expect(page.locator('[data-convert]')).toBeEnabled();

    // Removing the uploaded file keeps the editable text.
    await page.locator('[data-clear-file]').click();
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(textarea).toHaveValue(/Sample text document/);
    await expect(page.locator('[data-convert]')).toBeEnabled();

    // Short pasted text with US Letter, 14 pt, wide margins, page numbers on.
    await page.locator('input[name="paper-size"][value="letter"]').check();
    await page.locator('[data-font-size]').selectOption('14');
    await page.locator('[data-margin]').selectOption('wide');
    await textarea.fill('Hello PDF from FileFlow Tools.');
    await expect(page.locator('[data-text-stats]')).toContainText('30 characters');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-progress]')).toBeVisible();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-result-heading]')).toBeFocused();
    await expect(page.locator('[data-result-summary]')).toContainText('document.pdf');
    await expect(page.locator('[data-result-summary]')).toContainText('1 page');

    const first = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'short-letter.pdf');
    expect(first.suggested).toBe('document.pdf');
    const firstLoaded = await PDFDocument.load(first.buffer);
    expect(firstLoaded.getPageCount()).toBe(1);
    const firstSize = firstLoaded.getPage(0).getSize();
    expect(firstSize.width).toBeCloseTo(612, 0);
    expect(firstSize.height).toBeCloseTo(792, 0);
    const firstText = await extractPdfText(first.buffer);
    expect(firstText.text).toContain('Hello PDF from FileFlow Tools.');
    expect(firstText.text).toContain('Page 1 of 1');

    // Turning page numbers off invalidates the result; regenerate without footer.
    await page.locator('[data-page-numbers]').uncheck();
    await expect(page.locator('[data-result]')).toBeHidden();
    await textarea.fill('No page numbers here.');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    const noNumbers = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'no-numbers.pdf');
    const noNumbersText = await extractPdfText(noNumbers.buffer);
    expect(noNumbersText.text).toContain('No page numbers here.');
    expect(noNumbersText.text).not.toContain('Page 1 of');

    // Unsupported characters are reported clearly instead of producing broken text.
    await textarea.fill('Hello 世界 😀');
    await expect(page.locator('[data-result]')).toBeHidden();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error]')).toBeVisible();
    await expect(page.locator('[data-error-title]')).toHaveText("Some characters can't be shown in the PDF");
    await expect(page.locator('[data-error-message]')).toContainText('世');
    await expect(page.locator('[data-error-message]')).toContainText('😀');
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeEnabled();

    // Western European accents work after replacing the unsupported characters.
    await textarea.fill('Café résumé — €25');
    await expect(page.locator('[data-error]')).toBeHidden();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    const accents = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'accents.pdf');
    const accentsText = await extractPdfText(accents.buffer);
    expect(accentsText.text).toContain('Café résumé');
    expect(accentsText.text).toContain('€25');

    // Upload again: the PDF is named after the TXT file and settings persist.
    await page.locator('#txt-file').setInputFiles(fixture('sample.txt'));
    await expect(page.locator('[data-file-name]')).toHaveText('sample.txt');
    await page.locator('input[name="paper-size"][value="a4"]').check();
    await page.locator('[data-font-size]').selectOption('12');
    await page.locator('[data-margin]').selectOption('normal');
    await page.locator('[data-page-numbers]').check();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-result-summary]')).toContainText('sample.pdf');
    const uploaded = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'sample-upload.pdf');
    expect(uploaded.suggested).toBe('sample.pdf');
    const uploadedText = await extractPdfText(uploaded.buffer);
    expect(uploadedText.text).toContain('Sample text document');
    expect(uploadedText.text).toContain('Final paragraph: thank you for testing FileFlow Tools.');
    expect(uploadedText.text).toMatch(/Page 1 of \d+/);

    // Create another PDF clears text and file but keeps layout settings.
    await page.locator('[data-create-another]').click();
    await expect(textarea).toHaveValue('');
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('[data-font-size]')).toHaveValue('12');
    await expect(page.locator('[data-margin]')).toHaveValue('normal');
    await expect(textarea).toBeFocused();
  });

  test('paginates long text automatically and recalculates pages when layout changes', async ({ page }) => {
    await page.goto('txt-to-pdf/');
    const longText = Array.from(
      { length: 70 },
      (_, index) =>
        `Paragraph ${index + 1}: FileFlow Tools turns plain text into a clean, paginated PDF without uploading anything. Long lines wrap automatically and pages are added whenever the current page is full.`,
    ).join('\n\n');
    const textarea = page.locator('[data-text-input]');
    await textarea.fill(longText);
    await page.locator('input[name="paper-size"][value="letter"]').check();
    await page.locator('[data-font-size]').selectOption('14');
    await page.locator('[data-margin]').selectOption('wide');
    await page.locator('[data-page-numbers]').check();

    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 20_000 });
    const summary = (await page.locator('[data-result-summary]').textContent()) || '';
    const largePages = pageCountFromSummary(summary);
    expect(largePages).toBeGreaterThanOrEqual(8);

    const large = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'long-large.pdf');
    const largeDoc = await PDFDocument.load(large.buffer);
    expect(largeDoc.getPageCount()).toBe(largePages);
    const largeText = await extractPdfText(large.buffer);
    expect(largeText.numPages).toBe(largePages);
    expect(largeText.pages[0]).toContain('Page 1 of');
    expect(largeText.pages[largePages - 1]).toContain(`Page ${largePages} of ${largePages}`);
    expect(largeText.text).toContain('Paragraph 1:');
    expect(largeText.text).toContain('Paragraph 70:');

    // Smaller font, narrower margins, and A4 fit more text per page.
    await page.locator('[data-font-size]').selectOption('10');
    await page.locator('[data-margin]').selectOption('narrow');
    await page.locator('input[name="paper-size"][value="a4"]').check();
    await expect(page.locator('[data-result]')).toBeHidden();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 20_000 });
    const compactSummary = (await page.locator('[data-result-summary]').textContent()) || '';
    const compactPages = pageCountFromSummary(compactSummary);
    expect(compactPages).toBeLessThan(largePages);
    const compact = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'long-compact.pdf');
    const compactDoc = await PDFDocument.load(compact.buffer);
    expect(compactDoc.getPageCount()).toBe(compactPages);
    const compactText = await extractPdfText(compact.buffer);
    expect(compactText.pages[0]).toContain(`Page 1 of ${compactPages}`);
    expect(compactText.pages[compactPages - 1]).toContain(`Page ${compactPages} of ${compactPages}`);
  });
});
