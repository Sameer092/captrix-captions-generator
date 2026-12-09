import path from 'node:path';
import fs from 'node:fs';
import { UPLOADS, OUTPUTS } from '../config/paths.js';
import { burnSubtitles } from '../services/ffmpeg.js';
import { exportQueue } from '../services/queue.js';
import { segmentsToAss } from '../utils/ass.js';
import { segmentsToWords, generateRollingWindow } from '../utils/rolling.js';
import { applyTrim, applyTrimToWords } from '../utils/trim.js';
import { applyCutsToEvents, applyCutsToWords, normaliseCuts, keptRanges } from '../utils/cuts.js';
import { decorateText, decorateWords } from '../utils/emojis.js';

const parseJsonField = (value) => JSON.parse(value);

export const exportVideo = async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'no_video' });

  let segments;
  try {
    segments = parseJsonField(req.body.segments || '[]');
  } catch {
    return res.status(400).json({ error: 'invalid_segments' });
  }
  if (!Array.isArray(segments) || segments.length === 0) {
    return res.status(400).json({ error: 'segments_required' });
  }

  let wordsArr = null;
  if (req.body.words) {
    try {
      const parsed = parseJsonField(req.body.words);
      if (Array.isArray(parsed) && parsed.length > 0) wordsArr = parsed;
    } catch {
      return res.status(400).json({ error: 'invalid_words' });
    }
  }

  let captionStyle = null;
  if (req.body.style) {
    try {
      captionStyle = parseJsonField(req.body.style);
    } catch {
      return res.status(400).json({ error: 'invalid_style' });
    }
  }

  const N = parseInt(req.body.wordsPerCaption || '0', 10) || 0;
  const trimStartMs = Math.max(0, parseInt(req.body.trimStartMs || '0', 10) || 0);
  const trimEndMs = Math.max(0, parseInt(req.body.trimEndMs || '0', 10) || 0);
  const useEmoji = String(req.body.autoEmoji || '').toLowerCase() === 'true';

  let cuts = [];
  if (req.body.cuts) {
    try {
      const parsed = parseJsonField(req.body.cuts);
      if (Array.isArray(parsed)) cuts = normaliseCuts(parsed);
    } catch {
      return res.status(400).json({ error: 'invalid_cuts' });
    }
  }

  let sourceWords = wordsArr || (N > 0 ? segmentsToWords(segments) : null);
  let workingSegments = segments;
  if (useEmoji) {
    if (sourceWords) sourceWords = decorateWords(sourceWords);
    workingSegments = segments.map((s) => ({ ...s, text: decorateText(s.text) }));
  }

  if (trimStartMs > 0 || trimEndMs > 0) {
    if (sourceWords) sourceWords = applyTrimToWords(sourceWords, trimStartMs, trimEndMs);
    workingSegments = applyTrim(workingSegments, trimStartMs, trimEndMs);
  }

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

  const finalSegments =
    N > 0 && sourceWords ? generateRollingWindow(sourceWords, N) : workingSegments;

  if (finalSegments.length === 0) {
    return res
      .status(400)
      .json({ error: 'empty_after_trim', detail: 'No captions inside trim window.' });
  }

  const jobDir = path.join(UPLOADS, `export-${Date.now()}`);
  fs.mkdirSync(jobDir, { recursive: true });
  const assPath = path.join(jobDir, 'captions.ass');
  fs.writeFileSync(assPath, segmentsToAss(finalSegments, { captionStyle }), 'utf8');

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
    const span = trimEndMs > 0 ? trimEndMs - trimStartMs : 0;
    if (span > 0) {
      kept = keptRanges(
        span,
        inRange.map((c) => ({ startMs: c.startMs - trimStartMs, endMs: c.endMs - trimStartMs })),
      ).map((r) => ({ startMs: r.startMs + trimStartMs, endMs: r.endMs + trimStartMs }));
    }
  }

  try {
    const out = await exportQueue.enqueue(() =>
      burnSubtitles(file.path, assPath, OUTPUTS, { trimStartMs, trimEndMs, keptRanges: kept }),
    );
    res.json({ file: `/files/outputs/${path.basename(out)}` });
  } catch (e) {
    console.error('[export] error:', e);
    res.status(500).json({ error: 'export_failed', detail: String(e?.message ?? e) });
  } finally {
    try {
      fs.rmSync(jobDir, { recursive: true, force: true });
    } catch {}
  }
};
