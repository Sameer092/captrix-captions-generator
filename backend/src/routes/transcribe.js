import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { extractWav } from '../services/ffmpeg.js';
import { runWhisper } from '../services/whisper.js';
import { transcribeQueue } from '../services/queue.js';
import { groupWordsIntoSentences } from '../utils/group.js';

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
    // Caption window: only transcribe this slice of the video. Whisper
    // will see a shorter audio file, finish faster, and won't hallucinate
    // during silence outside the window. We add `captionStartMs` back to
    // every timestamp so the segments line up with the ORIGINAL video
    // timeline (the mobile app shows captions over the full video).
    const captionStartMs = Math.max(
      0,
      parseInt(req.body.captionStartMs || '0', 10) || 0
    );
    const captionEndMs = Math.max(
      0,
      parseInt(req.body.captionEndMs || '0', 10) || 0
    );

    const tmpDir = path.join(UPLOADS, `job-${Date.now()}`);
    fs.mkdirSync(tmpDir, { recursive: true });

    try {
      const wav = await extractWav(file.path, tmpDir, {
        captionStartMs,
        captionEndMs,
      });

      console.log(
        `[transcribe] window=[${captionStartMs}-${
          captionEndMs || '∞'
        }]ms queue: active=${transcribeQueue.active} pending=${transcribeQueue.pending}`
      );
      const { language: detected, segments: rawWords } = await transcribeQueue.enqueue(
        () => runWhisper(wav, { language })
      );

      // Whisper output is 0-relative to the trimmed WAV. Shift back so
      // mobile project timestamps align with the original full video.
      const offset = captionStartMs;
      const words = rawWords.map((w, i) => ({
        text: w.text,
        startMs: w.startMs + offset,
        endMs: w.endMs + offset,
        id: `w_${i}`,
      }));
      const segments = groupWordsIntoSentences(words);

      res.json({
        language: detected,
        segments,
        words,
        captionStartMs,
        captionEndMs,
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
