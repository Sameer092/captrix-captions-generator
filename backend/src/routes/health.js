import { Router } from 'express';
import fs from 'node:fs';
import { transcribeQueue, exportQueue } from '../services/queue.js';

const router = Router();

router.get('/', (_req, res) => {
  const whisperBin = process.env.WHISPER_BIN || '';
  const whisperModel = process.env.WHISPER_MODEL || '';
  res.json({
    ok: true,
    service: 'captrix-backend',
    time: new Date().toISOString(),
    whisper: {
      bin: whisperBin,
      binExists: whisperBin ? fs.existsSync(whisperBin) : false,
      model: whisperModel,
      modelExists: whisperModel ? fs.existsSync(whisperModel) : false,
    },
    queues: {
      transcribe: {
        active: transcribeQueue.active,
        pending: transcribeQueue.pending,
      },
      export: {
        active: exportQueue.active,
        pending: exportQueue.pending,
      },
    },
  });
});

export default router;
