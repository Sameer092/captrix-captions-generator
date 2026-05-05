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
    const tmpDir = path.join(UPLOADS, `job-${Date.now()}`);
    fs.mkdirSync(tmpDir, { recursive: true });

    try {
      const wav = await extractWav(file.path, tmpDir);

      // Whisper is heavy. Serialise concurrent requests so two clients
      // hitting the backend at the same time don't tank each other's
      // throughput by competing for Metal.
      console.log(
        `[transcribe] queue: active=${transcribeQueue.active} pending=${transcribeQueue.pending}`
      );
      const { language: detected, segments: rawWords } = await transcribeQueue.enqueue(
        () => runWhisper(wav, { language })
      );

      // Whisper now returns one word per segment with accurate timestamps.
      // The mobile app uses these for rolling captions (precise sync) and
      // shows grouped sentences in the editor for human-friendly editing.
      const words = rawWords.map((w, i) => ({
        text: w.text,
        startMs: w.startMs,
        endMs: w.endMs,
        id: `w_${i}`,
      }));
      const segments = groupWordsIntoSentences(words);

      res.json({
        language: detected,
        segments, // grouped sentences for the editor UI
        words,    // raw word-level timings for rolling / animation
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
