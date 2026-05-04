import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { extractWav } from '../services/ffmpeg.js';
import { runWhisper } from '../services/whisper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS = path.resolve(__dirname, '..', '..', 'uploads');

const router = Router();

router.post(
  '/',
  verifyFirebaseToken,
  uploadVideo.single('video'),
  async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'no_video' });

    const language = req.body.language;
    const tmpDir = path.join(UPLOADS, `job-${Date.now()}`);
    fs.mkdirSync(tmpDir, { recursive: true });

    try {
      const wav = await extractWav(file.path, tmpDir);
      const { language: detected, segments } = await runWhisper(wav, {
        language,
      });

      res.json({
        language: detected,
        segments,
      });
    } catch (e) {
      console.error('[transcribe] error:', e);
      res.status(500).json({ error: 'transcribe_failed', detail: String(e?.message ?? e) });
    } finally {
      // best-effort cleanup of the WAV; keep the original upload for /export
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {}
    }
  }
);

export default router;
