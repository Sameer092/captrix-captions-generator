import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { UPLOADS, removeQuietly } from '../config/paths.js';
import { HttpError } from '../middleware/errors.js';
import { QueueFullError } from '../services/queue.js';
import { transcribeSchema } from '../validators/media.js';
import { groupWordsIntoSentences } from '../utils/group.js';

export const createTranscribeController = ({ queues, media }) => async (req, res) => {
  const file = req.file;
  if (!file) throw new HttpError(400, 'no_video');

  const tmpDir = path.join(UPLOADS, `job-${crypto.randomUUID()}`);

  try {
    const { language, captionStartMs, captionEndMs } = transcribeSchema.parse(req.body ?? {});
    if (queues.transcribe.isFull) throw new HttpError(503, 'server_busy');

    fs.mkdirSync(tmpDir, { recursive: true });

    let result;
    try {
      const wav = await media.extractWav(file.path, tmpDir, { captionStartMs, captionEndMs });
      result = await queues.transcribe.enqueue(() => media.runWhisper(wav, { language }));
    } catch (e) {
      if (e instanceof QueueFullError) throw new HttpError(503, 'server_busy');
      console.error('[transcribe] error:', e);
      throw new HttpError(500, 'transcribe_failed');
    }

    const shifted = result.segments.map((s, i) => ({
      ...s,
      startMs: s.startMs + captionStartMs,
      endMs: s.endMs + captionStartMs,
      id: `seg_${i}`,
    }));

    const wordLevel = String(process.env.WHISPER_WORD_LEVEL ?? 'true').toLowerCase() !== 'false';

    let segments;
    let words;
    if (wordLevel) {
      words = shifted.map((w, i) => ({ ...w, id: `w_${i}` }));
      segments = groupWordsIntoSentences(words);
    } else {
      segments = shifted;
      words = [];
    }

    res.json({ language: result.language, segments, words, captionStartMs, captionEndMs });
  } finally {
    removeQuietly(tmpDir);
    removeQuietly(file.path);
  }
};
