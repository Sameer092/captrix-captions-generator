import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import healthRouter from './routes/health.js';
import transcribeRouter from './routes/transcribe.js';
import exportRouter from './routes/export.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const UPLOADS = path.join(ROOT, 'uploads');
const OUTPUTS = path.join(ROOT, 'outputs');

for (const dir of [UPLOADS, OUTPUTS]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Static serving so the mobile app can download rendered videos.
app.use('/files/outputs', express.static(OUTPUTS));

app.use('/health', healthRouter);
app.use('/transcribe', transcribeRouter);
app.use('/export', exportRouter);

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`[captrix] backend listening on http://${HOST}:${PORT}`);
  console.log(`[captrix] uploads dir : ${UPLOADS}`);
  console.log(`[captrix] outputs dir : ${OUTPUTS}`);
});
