import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcWorker = path.join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
const publicDir = path.join(root, 'public');
const destWorker = path.join(publicDir, 'pdf.worker.min.mjs');

if (fs.existsSync(srcWorker)) {
  fs.mkdirSync(publicDir, { recursive: true });
  fs.copyFileSync(srcWorker, destWorker);
  console.log('Synced public/pdf.worker.min.mjs');
} else {
  console.warn('Skipped worker sync: pdf.worker.min.mjs not found in node_modules');
}
