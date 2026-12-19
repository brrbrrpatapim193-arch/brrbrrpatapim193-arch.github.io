/**
 * Regenerates the small original test fixtures in tests/fixtures.
 * Most fixtures are committed to the repository so tests do not need FFmpeg.
 * Run `npm run fixtures` only when you want to recreate them (requires ffmpeg
 * on PATH, or set FFMPEG_PATH).
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixturesDir = path.join(root, 'tests', 'fixtures');
fs.mkdirSync(fixturesDir, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

function runFfmpeg(args) {
  const result = spawnSync(ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (result.error) {
    throw new Error(`Could not run ffmpeg (${result.error.message}). Install ffmpeg or set FFMPEG_PATH.`);
  }
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed (${result.status}): ${result.stderr}`);
  }
}

// 3-second MP4 with a 440 Hz stereo AAC tone.
runFfmpeg([
  '-y',
  '-f', 'lavfi', '-i', 'testsrc2=size=320x240:rate=15:duration=3',
  '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100:duration=3',
  '-c:v', 'mpeg4', '-q:v', '8',
  '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
  '-shortest', '-movflags', '+faststart',
  path.join(fixturesDir, 'sample-video.mp4'),
]);

// 1-second silent MP4 (video only) for the "no audio track" case.
runFfmpeg([
  '-y',
  '-f', 'lavfi', '-i', 'testsrc2=size=160x120:rate=10:duration=1',
  '-c:v', 'mpeg4', '-q:v', '10', '-an',
  path.join(fixturesDir, 'no-audio.mp4'),
]);

// 2-second CD-quality stereo WAV tone.
runFfmpeg([
  '-y',
  '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=44100:duration=2',
  '-ac', '2', '-c:a', 'pcm_s16le', '-t', '2',
  path.join(fixturesDir, 'sample.wav'),
]);

// 1-second 8 kHz mono WAV to exercise mono + resampling behaviour.
runFfmpeg([
  '-y',
  '-f', 'lavfi', '-i', 'sine=frequency=330:sample_rate=8000:duration=1',
  '-ac', '1', '-c:a', 'pcm_s16le', '-t', '1',
  path.join(fixturesDir, 'sample-mono-8k.wav'),
]);

async function makeTextPdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = [
    {
      heading: 'FileFlow Test Report',
      lines: [
        'PAGE_ONE_ALPHA: This is the first page of the sample PDF.',
        'The quick brown fox jumps over the lazy dog.',
        'Quarterly summary for the north region.',
        'Numbers 12345 and punctuation: commas, periods, and dashes.',
      ],
    },
    {
      heading: 'Section Two: Results',
      lines: [
        'PAGE_TWO_BETA: Revenue increased by twelve percent this quarter.',
        'Customer satisfaction remained steady across all regions.',
        'The second line stays on page two.',
      ],
    },
    {
      heading: 'Appendix',
      lines: [
        'PAGE_THREE_GAMMA: Final remarks and appendix notes.',
        'Contact the team if you have questions about these figures.',
      ],
    },
  ];
  for (const pageData of pages) {
    const page = doc.addPage([595.28, 841.89]);
    page.drawText(pageData.heading, { x: 56, y: 760, size: 20, font: bold, color: rgb(0.06, 0.11, 0.23) });
    pageData.lines.forEach((line, index) => {
      page.drawText(line, { x: 56, y: 710 - index * 26, size: 12, font, color: rgb(0.1, 0.12, 0.16) });
    });
  }
  return doc.save();
}

async function makeImageOnlyPdf() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  page.drawRectangle({ x: 60, y: 300, width: 470, height: 320, color: rgb(0.82, 0.9, 1) });
  page.drawRectangle({ x: 100, y: 360, width: 220, height: 40, color: rgb(0.12, 0.37, 0.94) });
  return doc.save();
}

fs.writeFileSync(path.join(fixturesDir, 'sample.pdf'), await makeTextPdf());
fs.writeFileSync(path.join(fixturesDir, 'image-only.pdf'), await makeImageOnlyPdf());
fs.writeFileSync(path.join(fixturesDir, 'corrupt.pdf'), 'This is not a PDF file. It is plain text with a .pdf extension.\n');
fs.writeFileSync(path.join(fixturesDir, 'not-a-video.mp4'), 'This is not an MP4 file.\n');
fs.writeFileSync(path.join(fixturesDir, 'not-a-wav.wav'), 'This is not a WAV file.\n');
fs.writeFileSync(path.join(fixturesDir, 'corrupt.png'), 'This is not a PNG image.\n');
fs.writeFileSync(path.join(fixturesDir, 'empty.txt'), '');

const longLine = 'FileFlow Tools turns plain text into a tidy, paginated PDF without uploading anything. ';
const paragraphs = [
  'Sample text document',
  '',
  longLine.repeat(8).trim(),
  '',
  'Second paragraph: blank lines are preserved, long lines wrap automatically, and pages are added when needed. ' +
    'This file is intentionally longer than one page when rendered at 12 pt on A4 paper.',
  '',
  'Third paragraph with a list of items:',
  '- First item with some details.',
  '- Second item with more details.',
  '- Third item with a slightly longer explanation so the wrapping logic gets a little exercise.',
  '',
  'Final paragraph: thank you for testing FileFlow Tools.',
];
fs.writeFileSync(path.join(fixturesDir, 'sample.txt'), `${paragraphs.join('\n')}\n`, 'utf8');

const sizes = ['sample-video.mp4', 'no-audio.mp4', 'sample.wav', 'sample-mono-8k.wav', 'sample.pdf', 'image-only.pdf', 'sample.txt'];
for (const name of sizes) {
  console.log(`${name}: ${fs.statSync(path.join(fixturesDir, name)).size} bytes`);
}
console.log('Fixtures regenerated. sample-photo.png/jpg, transparent.png, and sample-encrypted.pdf are kept as committed.');
