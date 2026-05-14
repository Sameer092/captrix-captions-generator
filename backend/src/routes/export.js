import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { uploadVideo } from '../middleware/upload.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { burnSubtitles } from '../services/ffmpeg.js';
import { exportQueue } from '../services/queue.js';
import { segmentsToAss } from '../utils/ass.js';
import {
  segmentsToWords,
  generateRollingWindow,
} from '../utils/rolling.js';
import { applyTrim, applyTrimToWords } from '../utils/trim.js';
import {
  applyCutsToEvents,
  applyCutsToWords,
  normaliseCuts,
  keptRanges,
} from '../utils/cuts.js';
import { decorateText, decorateWords } from '../utils/emojis.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');
const UPLOADS = path.join(ROOT, 'uploads');
const OUTPUTS = path.join(ROOT, 'outputs');

const router = Router();

router.post(
  '/',
  verifyFirebaseToken,
  uploadVideo.single('video'),
  async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'no_video' });

    let segments;
    try {
      segments = JSON.parse(req.body.segments || '[]');
    } catch {
      return res.status(400).json({ error: 'invalid_segments' });
    }
    if (!Array.isArray(segments) || segments.length === 0) {
      return res.status(400).json({ error: 'segments_required' });
    }

    let wordsArr = null;
    if (req.body.words) {
      try {
        const parsed = JSON.parse(req.body.words);
        if (Array.isArray(parsed) && parsed.length > 0) wordsArr = parsed;
      } catch {
        return res.status(400).json({ error: 'invalid_words' });
      }
    }

    let captionStyle = null;
    if (req.body.style) {
      try {
        captionStyle = JSON.parse(req.body.style);
      } catch {
        return res.status(400).json({ error: 'invalid_style' });
      }
    }

    const N = parseInt(req.body.wordsPerCaption || '0', 10) || 0;
    const trimStartMs = Math.max(
      0,
      parseInt(req.body.trimStartMs || '0', 10) || 0
    );
    const trimEndMs = Math.max(
      0,
      parseInt(req.body.trimEndMs || '0', 10) || 0
    );
    const useEmoji = String(req.body.autoEmoji || '').toLowerCase() === 'true';
    let cuts = [];
    if (req.body.cuts) {
      try {
        const parsed = JSON.parse(req.body.cuts);
        if (Array.isArray(parsed)) cuts = normaliseCuts(parsed);
      } catch {
        return res.status(400).json({ error: 'invalid_cuts' });
      }
    }

    // 1. Choose source words for rolling, or sentences for static. Apply
    //    auto-emoji decoration on the source so the same word picks up
    //    the same emoji in every event it appears in.
    let sourceWords =
      wordsArr || (N > 0 ? segmentsToWords(segments) : null);
    let workingSegments = segments;
    if (useEmoji) {
      if (sourceWords) sourceWords = decorateWords(sourceWords);
      workingSegments = segments.map((s) => ({
        ...s,
        text: decorateText(s.text),
      }));
    }

    // 2. Apply trim BEFORE rolling so we don't waste cycles on events that
    //    will be dropped, and so the indexes line up.
    if (trimStartMs > 0 || trimEndMs > 0) {
      if (sourceWords) {
        sourceWords = applyTrimToWords(sourceWords, trimStartMs, trimEndMs);
      }
      workingSegments = applyTrim(workingSegments, trimStartMs, trimEndMs);
    }

    // 2b. Apply mid-video cuts. The cut ranges come in SOURCE-video time;
    //     since trim has already been applied above, we shift cuts by the
    //     same trimStartMs so they're consistent with the post-trim
    //     timeline that words/segments now live on.
    let shiftedCuts = cuts;
    if (cuts.length > 0 && trimStartMs > 0) {
      shiftedCuts = cuts
        .map((c) => ({
          startMs: Math.max(0, c.startMs - trimStartMs),
          endMs: Math.max(0, c.endMs - trimStartMs),
        }))
        .filter((c) => c.endMs > c.startMs);
    }
    if (shiftedCuts.length > 0) {
      if (sourceWords) sourceWords = applyCutsToWords(sourceWords, shiftedCuts);
      workingSegments = applyCutsToEvents(workingSegments, shiftedCuts);
    }

    // 3. Build final caption events.
    const finalSegments =
      N > 0 && sourceWords
        ? generateRollingWindow(sourceWords, N)
        : workingSegments;

    if (finalSegments.length === 0) {
      return res
        .status(400)
        .json({ error: 'empty_after_trim', detail: 'No captions inside trim window.' });
    }

    const jobDir = path.join(UPLOADS, `export-${Date.now()}`);
    fs.mkdirSync(jobDir, { recursive: true });
    const assPath = path.join(jobDir, 'captions.ass');

    fs.writeFileSync(
      assPath,
      segmentsToAss(finalSegments, { captionStyle }),
      'utf8'
    );
    // Compute the kept-ranges in SOURCE-video time for ffmpeg's concat
    // filter. The trim window itself becomes a "keep" frame around the
    // source.
    let kept = null;
    if (cuts.length > 0) {
      const sourceEnd = trimEndMs > 0 ? trimEndMs : Number.MAX_SAFE_INTEGER;
      const sourceStart = trimStartMs;
      const inRange = cuts
        .filter((c) => c.endMs > sourceStart && c.startMs < sourceEnd)
        .map((c) => ({
          startMs: Math.max(c.startMs, sourceStart),
          endMs: Math.min(c.endMs, sourceEnd),
        }));
      // Convert into kept ranges using the source span.
      const span = trimEndMs > 0 ? trimEndMs - trimStartMs : 0;
      if (span > 0) {
        kept = keptRanges(span, inRange.map((c) => ({
          startMs: c.startMs - trimStartMs,
          endMs: c.endMs - trimStartMs,
        })))
          .map((r) => ({
            startMs: r.startMs + trimStartMs,
            endMs: r.endMs + trimStartMs,
          }));
      }
    }

    console.log(
      `[export] mode=${N > 0 ? `rolling(N=${N})` : 'static'} ` +
        `style=${captionStyle?.preset ?? 'default'} ` +
        `emoji=${useEmoji} ` +
        `trim=[${trimStartMs}-${trimEndMs || '∞'}] ` +
        `cuts=${cuts.length} ` +
        `events=${finalSegments.length} ` +
        `queue(active=${exportQueue.active}, pending=${exportQueue.pending})`
    );

    try {
      const out = await exportQueue.enqueue(() =>
        burnSubtitles(file.path, assPath, OUTPUTS, {
          trimStartMs,
          trimEndMs,
          keptRanges: kept,
        })
      );
      const rel = '/files/outputs/' + path.basename(out);
      res.json({ file: rel });
    } catch (e) {
      console.error('[export] error:', e);
      res.status(500).json({
        error: 'export_failed',
        detail: String(e?.message ?? e),
      });
    } finally {
      try {
        fs.rmSync(jobDir, { recursive: true, force: true });
      } catch {}
    }
  }
);

export default router;
