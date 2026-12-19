import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

function normalizeBase(raw: string | undefined): string {
  let value = String(raw || '/fileflow-tools/').trim();
  if (!value) value = '/';
  if (!value.startsWith('/')) value = `/${value}`;
  if (!value.endsWith('/')) value = `${value}/`;
  return value.replace(/\/{2,}/g, '/');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, '');
  const base = normalizeBase(env.BASE_PATH || process.env.BASE_PATH || '/fileflow-tools/');
  const entriesFile = path.join(root, 'src', 'generated', 'entries.json');
  if (!fs.existsSync(entriesFile)) {
    throw new Error('Missing src/generated/entries.json. Run "node scripts/generate-pages.mjs" before starting Vite.');
  }
  const entries = JSON.parse(fs.readFileSync(entriesFile, 'utf8'));
  const input: Record<string, string> = {};
  for (const file of entries) {
    const key =
      file
        .replace(/\/index\.html$/i, '')
        .replace(/\.html$/i, '')
        .replace(/[^a-z0-9]+/gi, '_')
        .replace(/^_+|_+$/g, '') || 'home';
    input[key] = path.join(root, file);
  }

  return {
    root,
    base,
    publicDir: 'public',
    build: {
      target: 'es2022',
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: false,
      cssCodeSplit: true,
      chunkSizeWarningLimit: 1800,
      rolldownOptions: {
        input,
      },
    },
    worker: {
      format: 'es',
    },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: false,
    },
    preview: {
      host: '127.0.0.1',
      port: 4173,
      strictPort: true,
    },
  };
});
