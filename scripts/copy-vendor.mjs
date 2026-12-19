import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const coreDir = path.join(root, 'node_modules', '@ffmpeg', 'core');
const sourceDir = path.join(coreDir, 'dist', 'esm');
const targetDir = path.join(root, 'public', 'vendor', 'ffmpeg');

const files = ['ffmpeg-core.js', 'ffmpeg-core.wasm'];
fs.mkdirSync(targetDir, { recursive: true });

for (const file of files) {
  const source = path.join(sourceDir, file);
  if (!fs.existsSync(source)) {
    throw new Error(`Missing FFmpeg core asset: ${source}. Run "npm install" first.`);
  }
  fs.copyFileSync(source, path.join(targetDir, file));
}

const pkg = JSON.parse(fs.readFileSync(path.join(coreDir, 'package.json'), 'utf8'));
const wasmBytes = fs.statSync(path.join(targetDir, 'ffmpeg-core.wasm')).size;
if (wasmBytes < 10_000_000) {
  throw new Error(`FFmpeg core wasm looks unexpectedly small (${wasmBytes} bytes).`);
}

fs.writeFileSync(
  path.join(targetDir, 'VERSION.txt'),
  `@ffmpeg/core ${pkg.version}\nLicense: ${pkg.license}\nSource: ${pkg.repository?.url || 'https://github.com/ffmpegwasm/ffmpeg.wasm'}\nFiles: ffmpeg-core.js, ffmpeg-core.wasm (unmodified ESM single-threaded build)\n`,
  'utf8',
);

console.log(
  `[fileflow] Copied @ffmpeg/core ${pkg.version} single-threaded assets to public/vendor/ffmpeg (${(wasmBytes / 1024 / 1024).toFixed(1)} MB wasm).`,
);
