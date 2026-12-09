import path from 'node:path';
import fs from 'node:fs';
import { UPLOADS } from '../config/paths.js';
import { extractWav } from '../services/ffmpeg.js';
import { runWhisper } from '../services/whisper.js';
import { transcribeQueue } from '../services/queue.js';
import { groupWordsIntoSentences } from '../utils/group.js';

export const transcribe = async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'no_video' });

  const language = req.body.language;
  const captionStartMs = Math.max(0, parseInt(req.body.captionStartMs || '0', 10) || 0);
  const captionEndMs = Math.max(0, parseInt(req.body.captionEndMs || '0', 10) || 0);

  const tmpDir = path.join(UPLOADS, `job-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  try {
    const wav = await extractWav(file.path, tmpDir, { captionStartMs, captionEndMs });

    const { language: detected, segments: rawSegments } = await transcribeQueue.enqueue(() =>
      runWhisper(wav, { language }),
    );

    const offset = captionStartMs;
    const shifted = rawSegments.map((s, i) => ({
      ...s,
      startMs: s.startMs + offset,
      endMs: s.endMs + offset,
      id: `seg_${i}`,
    }));

    const wordLevel =
      String(process.env.WHISPER_WORD_LEVEL ?? 'true').toLowerCase() !== 'false';

    let segments;
    let words;
    if (wordLevel) {
      words = shifted.map((w, i) => ({ ...w, id: `w_${i}` }));
      segments = groupWordsIntoSentences(words);
    } else {
      segments = shifted;
      words = [];
    }

    res.json({ language: detected, segments, words, captionStartMs, captionEndMs });
  } catch (e) {
    console.error('[transcribe] error:', e);
    res.status(500).json({ error: 'transcribe_failed', detail: String(e?.message ?? e) });
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }
};
