import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT = path.resolve(__dirname, '..', '..');
export const UPLOADS = path.join(ROOT, 'uploads');
export const OUTPUTS = path.join(ROOT, 'outputs');

export const ensureDirs = () => {
  for (const dir of [UPLOADS, OUTPUTS]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
};
