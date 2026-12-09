import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { UPLOADS, OUTPUTS, ensureDirs } from './config/paths.js';
import healthRouter from './routes/health.js';
import transcribeRouter from './routes/transcribe.js';
import exportRouter from './routes/export.js';

ensureDirs();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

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
