import { expect, test } from '@playwright/test';
import { parseBuffer } from 'music-metadata';
import { fixture, triggerAndSaveDownload } from './helpers';

test.describe('WAV to MP3 converter', () => {
  test.setTimeout(180_000);

  test('shows WAV details, converts stereo and mono files at the chosen bitrate, and rejects invalid WAV data', async ({ page }) => {
    await page.goto('wav-to-mp3/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('WAV to MP3 Converter');
    await expect(page.locator('input[name="wav-bitrate"][value="192"]')).toBeChecked();
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // A file with a .wav extension but no valid RIFF/WAVE header is rejected.
    await page.locator('#wav-file').setInputFiles(fixture('not-a-wav.wav'));
    await expect(page.locator('[data-error]')).toBeVisible();
    await expect(page.locator('[data-error-message]')).toContainText(/valid WAV header/i);
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Standard 44.1 kHz stereo 16-bit WAV.
    await page.locator('#wav-file').setInputFiles(fixture('sample.wav'));
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-file-name]')).toHaveText('sample.wav');
    await expect(page.locator('[data-file-meta]')).toContainText('0:02');
    await expect(page.locator('[data-file-meta]')).toContainText('44.1 kHz');
    await expect(page.locator('[data-file-meta]')).toContainText('Stereo');
    await expect(page.locator('[data-file-meta]')).toContainText('16-bit PCM');
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-estimate]')).toContainText('192 kbps');

    await page.locator('input[name="wav-bitrate"][value="128"]').check();
    await expect(page.locator('[data-estimate]')).toContainText('128 kbps');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-progress]')).toBeVisible();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 90_000 });
    await expect(page.locator('[data-result-summary]')).toContainText('sample.mp3');
    await expect(page.locator('[data-result-summary]')).toContainText('128 kbps');
    await expect(page.locator('[data-result-summary]')).toContainText('0:02');

    const stereo = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'sample-128.mp3');
    expect(stereo.suggested).toBe('sample.mp3');
    const stereoMeta = await parseBuffer(stereo.buffer, { mimeType: 'audio/mpeg' });
    expect(stereoMeta.format.codec).toMatch(/MPEG.*Layer 3/i);
    expect(stereoMeta.format.bitrate).toBe(128_000);
    expect(stereoMeta.format.sampleRate).toBe(44_100);
    expect(stereoMeta.format.numberOfChannels).toBe(2);
    expect(stereoMeta.format.duration).toBeGreaterThan(1.7);
    expect(stereoMeta.format.duration).toBeLessThan(2.4);

    // Repeated conversion without refreshing: 8 kHz mono WAV, 96 kbps.
    await page.locator('[data-convert-another]').click();
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('input[name="wav-bitrate"][value="128"]')).toBeChecked();
    await page.locator('#wav-file').setInputFiles(fixture('sample-mono-8k.wav'));
    await expect(page.locator('[data-convert]')).toBeEnabled();
    await expect(page.locator('[data-file-meta]')).toContainText('8 kHz');
    await expect(page.locator('[data-file-meta]')).toContainText('Mono');
    await page.locator('input[name="wav-bitrate"][value="96"]').check();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-result-summary]')).toContainText('96 kbps');
    const mono = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'mono-8k-96.mp3');
    const monoMeta = await parseBuffer(mono.buffer, { mimeType: 'audio/mpeg' });
    expect(monoMeta.format.bitrate).toBe(96_000);
    expect(monoMeta.format.sampleRate).toBe(44_100);
    expect(monoMeta.format.numberOfChannels).toBe(1);
    expect(monoMeta.format.duration).toBeGreaterThan(0.7);
    expect(monoMeta.format.duration).toBeLessThan(1.6);

    // Remove file returns to an empty, disabled state.
    await page.locator('[data-convert-another]').click();
    await page.locator('#wav-file').setInputFiles(fixture('sample.wav'));
    await expect(page.locator('[data-file-card]')).toBeVisible();
    await page.locator('[data-clear-file]').click();
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('#wav-file')).toBeFocused();
  });
});
