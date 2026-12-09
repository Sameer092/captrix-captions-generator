import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT = path.resolve(__dirname, '..', '..');
export const UPLOADS = process.env.CAPTRIX_UPLOADS_DIR || path.join(ROOT, 'uploads');
export const OUTPUTS = process.env.CAPTRIX_OUTPUTS_DIR || path.join(ROOT, 'outputs');
export const FONTS = path.join(ROOT, 'fonts');

export const ensureDirs = () => {
  for (const dir of [UPLOADS, OUTPUTS]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
};

export const removeQuietly = (target) => {
  try {
    fs.rmSync(target, { recursive: true, force: true });
  } catch (e) {
    console.error(`[captrix] could not remove ${target}:`, e.message);
  }
};
