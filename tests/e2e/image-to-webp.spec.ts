import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { imageSize } from 'image-size';
import { fixture, triggerAndSaveDownload } from './helpers';

test.describe('Image to WebP converter', () => {
  test('previews JPG/PNG images, converts at different quality levels, compares sizes, and keeps transparency', async ({ page }) => {
    await page.goto('image-to-webp/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Image to WebP Converter');
    await expect(page.locator('[data-quality]')).toHaveValue('80');
    await expect(page.locator('[data-quality-value]')).toHaveText('80%');
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('[data-preview]')).toBeHidden();

    // Unsupported type.
    await page.locator('#webp-file').setInputFiles({
      name: 'animation.gif',
      mimeType: 'image/gif',
      buffer: Buffer.from('GIF89a'),
    });
    await expect(page.locator('[data-error]')).toContainText('File not supported');
    await expect(page.locator('[data-error-message]')).toContainText('JPG or PNG');
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Corrupt PNG.
    await page.locator('#webp-file').setInputFiles(fixture('corrupt.png'));
    await expect(page.locator('[data-error-title]')).toHaveText("This image couldn't be opened");
    await expect(page.locator('[data-error-message]')).toContainText(/valid JPG or PNG/i);
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Valid PNG.
    await page.locator('#webp-file').setInputFiles(fixture('sample-photo.png'));
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-preview]')).toBeVisible();
    await expect(page.locator('[data-original-caption]')).toContainText('Original · PNG · 1,600 × 1,067 px · 1.18 MB');
    await expect(page.locator('[data-original-preview]')).toHaveAttribute('alt', /Preview of the original PNG image: sample-photo.png/);
    await expect(page.locator('[data-file-meta]')).toContainText('1,600 × 1,067 px');
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-result-preview]')).toBeHidden();

    // Convert at default 80%.
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-progress]')).toBeVisible();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-result-heading]')).toBeFocused();
    await expect(page.locator('[data-result-preview]')).toBeVisible();
    await expect(page.locator('[data-result-summary]')).toContainText('smaller than the original (1.18 MB)');
    await expect(page.locator('[data-webp-preview]')).toHaveAttribute('alt', /Preview of the converted WebP image/);
    await expect(page.locator('[data-result-caption]')).toContainText('WebP · 1,600 × 1,067 px');

    const png80 = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'photo-80.webp');
    expect(png80.suggested).toBe('sample-photo.webp');
    expect(png80.buffer.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(png80.buffer.subarray(8, 12).toString('ascii')).toBe('WEBP');
    const dims = imageSize(png80.buffer);
    expect(dims.width).toBe(1600);
    expect(dims.height).toBe(1067);
    expect(dims.type).toBe('webp');
    expect(png80.buffer.length).toBeGreaterThan(15_000);
    expect(png80.buffer.length).toBeLessThan(40_000);

    // Lower quality invalidates the result and produces a smaller file.
    await page.locator('[data-quality]').fill('50');
    await expect(page.locator('[data-quality-value]')).toHaveText('50%');
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-result-preview]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeVisible();
    await expect(page.locator('[data-quality-hint]')).toContainText('Smaller file');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    const png50 = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'photo-50.webp');
    expect(png50.buffer.length).toBeLessThan(png80.buffer.length);

    // Higher quality produces a larger file.
    await page.locator('[data-quality]').fill('95');
    await expect(page.locator('[data-result]')).toBeHidden();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    const png95 = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'photo-95.webp');
    expect(png95.buffer.length).toBeGreaterThan(png80.buffer.length);

    // Convert another image: quality setting is kept, previews reset.
    await page.locator('[data-convert-another]').click();
    await expect(page.locator('[data-preview]')).toBeHidden();
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-quality]')).toHaveValue('95');
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // JPG input.
    await page.locator('[data-quality]').fill('80');
    await page.locator('#webp-file').setInputFiles(fixture('sample-photo.jpg'));
    await expect(page.locator('[data-original-caption]')).toContainText('Original · JPG · 1,600 × 1,067 px · 89.2 KB');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-result-summary]')).toContainText('smaller than the original (89.2 KB)');
    const jpg80 = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'photo-jpg-80.webp');
    expect(jpg80.suggested).toBe('sample-photo.webp');
    expect(jpg80.buffer.length).toBeLessThan(fixtureSize('sample-photo.jpg'));
    expect(imageSize(jpg80.buffer).width).toBe(1600);

    // Transparent PNG: alpha channel is preserved in the WebP output.
    await page.locator('[data-convert-another]').click();
    await page.locator('#webp-file').setInputFiles(fixture('transparent.png'));
    await expect(page.locator('[data-original-caption]')).toContainText('Original · PNG · 480 × 300 px');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    const transparent = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'transparent.webp');
    expect(transparent.buffer.subarray(8, 12).toString('ascii')).toBe('WEBP');
    const alpha = await page.evaluate(async (base64) => {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'image/webp' });
      const bitmap = await createImageBitmap(blob);
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      const corner = context.getImageData(2, 2, 1, 1).data[3];
      const center = context.getImageData(Math.floor(bitmap.width / 2), Math.floor(bitmap.height / 2), 1, 1).data[3];
      return { width: bitmap.width, height: bitmap.height, corner, center };
    }, transparent.buffer.toString('base64'));
    expect(alpha).toEqual({ width: 480, height: 300, corner: 0, center: 255 });
  });

  test('shows a graceful message when the browser cannot encode WebP', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function patched(this: HTMLCanvasElement, type?: string, quality?: number) {
        if (type === 'image/webp') return 'data:image/png;base64,';
        return original.call(this, type, quality);
      };
    });
    await page.goto('image-to-webp/');
    await page.locator('#webp-file').setInputFiles(fixture('sample-photo.jpg'));
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error]')).toBeVisible();
    await expect(page.locator('[data-error-title]')).toHaveText("Your browser can't create WebP images");
    await expect(page.locator('[data-error-message]')).toContainText(/Chrome, Edge, Firefox, or Safari/);
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeEnabled();
  });
});

function fixtureSize(name: string): number {
  return fs.statSync(fixture(name)).size;
}
