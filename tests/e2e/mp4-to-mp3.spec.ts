import { expect, test } from '@playwright/test';
import { parseBuffer } from 'music-metadata';
import { fixture, triggerAndSaveDownload } from './helpers';

test.describe('MP4 to MP3 converter', () => {
  test.setTimeout(180_000);

  test('converts MP4 with the chosen bitrate, repeats without refresh, and explains no-audio and damaged files', async ({ page }) => {
    await page.goto('mp4-to-mp3/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('MP4 to MP3 Converter');
    await expect(page.locator('input[name="mp4-bitrate"][value="192"]')).toBeChecked();
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('[data-result]')).toBeHidden();

    // Unsupported file type shows a clear error and does not enable conversion.
    await page.locator('#mp4-file').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('not a video'),
    });
    await expect(page.locator('[data-error]')).toBeVisible();
    await expect(page.locator('[data-error-message]')).toContainText('MP4');
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Select a real MP4.
    await page.locator('#mp4-file').setInputFiles(fixture('sample-video.mp4'));
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-file-name]')).toHaveText('sample-video.mp4');
    await expect(page.locator('[data-file-meta]')).toContainText('MP4 video');
    await expect(page.locator('[data-file-meta]')).toContainText('0:03');
    await expect(page.locator('[data-file-meta]')).toContainText('KB');
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-estimate]')).toContainText('192 kbps');

    // Pick 128 kbps and convert.
    await page.locator('input[name="mp4-bitrate"][value="128"]').check();
    await expect(page.locator('[data-estimate]')).toContainText('128 kbps');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-progress]')).toBeVisible();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('[data-result-heading]')).toBeFocused();
    await expect(page.locator('[data-result-summary]')).toContainText('sample-video.mp3');
    await expect(page.locator('[data-result-summary]')).toContainText('128 kbps');
    await expect(page.locator('[data-audio-preview]')).toHaveAttribute('src', /^blob:/);
    await expect(page.locator('[data-progress]')).toBeHidden();

    const first = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'first-128.mp3');
    expect(first.suggested).toBe('sample-video.mp3');
    expect(first.buffer.length).toBeGreaterThan(20_000);
    const firstMeta = await parseBuffer(first.buffer, { mimeType: 'audio/mpeg' });
    expect(firstMeta.format.codec).toMatch(/MPEG.*Layer 3/i);
    expect(firstMeta.format.bitrate).toBe(128_000);
    expect(firstMeta.format.duration).toBeGreaterThan(2.5);
    expect(firstMeta.format.duration).toBeLessThan(3.8);

    // Changing quality after a result invalidates the download and allows reconversion.
    await page.locator('input[name="mp4-bitrate"][value="96"]').check();
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeVisible();
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-estimate]')).toContainText('96 kbps');

    // Repeated conversion without refreshing the page reuses the loaded engine.
    const startedAt = Date.now();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 60_000 });
    expect(Date.now() - startedAt).toBeLessThan(60_000);
    await expect(page.locator('[data-result-summary]')).toContainText('96 kbps');
    const second = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'second-96.mp3');
    const secondMeta = await parseBuffer(second.buffer, { mimeType: 'audio/mpeg' });
    expect(secondMeta.format.bitrate).toBe(96_000);
    expect(second.buffer.length).toBeLessThan(first.buffer.length);

    // Convert another file resets the file/result but preserves the selected setting.
    await page.locator('[data-convert-another]').click();
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('#mp4-file')).toBeFocused();
    await expect(page.locator('input[name="mp4-bitrate"][value="96"]')).toBeChecked();
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // A silent MP4 produces a helpful error instead of an empty MP3.
    await page.locator('#mp4-file').setInputFiles(fixture('no-audio.mp4'));
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error]')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-error-title]')).toHaveText('Conversion failed');
    await expect(page.locator('[data-error-message]')).toContainText(/no audio track|doesn't contain an audio track/i);
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeEnabled();

    // A renamed non-video file is rejected by the conversion engine with a clear message.
    await page.locator('#mp4-file').setInputFiles(fixture('not-a-video.mp4'));
    await expect(page.locator('[data-convert]')).toBeEnabled({ timeout: 15_000 });
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error]')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-error-message]')).toContainText(/couldn't be read as an MP4 video/i);
  });

  test('cancels during engine loading and still converts on a later attempt', async ({ page }) => {
    await page.goto('mp4-to-mp3/');
    await page.locator('#mp4-file').setInputFiles(fixture('sample-video.mp4'));
    await expect(page.locator('[data-convert]')).toBeEnabled();

    await page.locator('[data-convert]').click();
    const cancel = page.locator('[data-cancel]');
    await expect(cancel).toBeVisible();
    await cancel.click();

    await expect(page.locator('[data-status]')).toBeVisible();
    await expect(page.locator('[data-status]')).toContainText(/cancelled/i);
    await expect(page.locator('[data-progress]')).toBeHidden();
    await expect(page.locator('[data-cancel]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeVisible();
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-result]')).toBeHidden();

    // The file is still selected; retrying must load a fresh engine and succeed.
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('[data-result-summary]')).toContainText('192 kbps');
    const output = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'after-cancel.mp3');
    const meta = await parseBuffer(output.buffer, { mimeType: 'audio/mpeg' });
    expect(meta.format.bitrate).toBe(192_000);
    expect(meta.format.duration).toBeGreaterThan(2.5);
  });
});
