import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { UPLOADS, OUTPUTS, removeQuietly } from '../config/paths.js';
import { HttpError } from '../middleware/errors.js';
import { QueueFullError } from '../services/queue.js';
import { exportSchema } from '../validators/media.js';
import { segmentsToAss } from '../utils/ass.js';
import { segmentsToWords, generateRollingWindow } from '../utils/rolling.js';
import { applyTrim, applyTrimToWords } from '../utils/trim.js';
import { applyCutsToEvents, applyCutsToWords, normaliseCuts, keptRanges } from '../utils/cuts.js';
import { decorateText, decorateWords } from '../utils/emojis.js';

export const buildExportPlan = (input) => {
  const { segments, style: captionStyle, trimStartMs, trimEndMs } = input;
  const N = input.wordsPerCaption;
  const useEmoji = input.autoEmoji;
  const wordsArr = input.words.length > 0 ? input.words : null;
  const cuts = normaliseCuts(input.cuts);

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
    throw new HttpError(400, 'empty_after_trim');
  }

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

  return { finalSegments, captionStyle, trimStartMs, trimEndMs, kept };
};

export const createExportController = ({ queues, media, outputs }) => async (req, res) => {
  const file = req.file;
  if (!file) throw new HttpError(400, 'no_video');

  const jobDir = path.join(UPLOADS, `export-${crypto.randomUUID()}`);

  try {
    const plan = buildExportPlan(exportSchema.parse(req.body ?? {}));
    if (queues.export.isFull) throw new HttpError(503, 'server_busy');

    fs.mkdirSync(jobDir, { recursive: true });
    const assPath = path.join(jobDir, 'captions.ass');
    fs.writeFileSync(
      assPath,
      segmentsToAss(plan.finalSegments, { captionStyle: plan.captionStyle }),
      'utf8',
    );

    let out;
    try {
      out = await queues.export.enqueue(() =>
        media.burnSubtitles(file.path, assPath, OUTPUTS, {
          trimStartMs: plan.trimStartMs,
          trimEndMs: plan.trimEndMs,
          keptRanges: plan.kept,
        }),
      );
    } catch (e) {
      if (e instanceof QueueFullError) throw new HttpError(503, 'server_busy');
      console.error('[export] error:', e);
      throw new HttpError(500, 'export_failed');
    }

    const name = outputs.register(out, req.user.uid);
    res.json({ file: `/files/outputs/${name}` });
  } finally {
    removeQuietly(jobDir);
    removeQuietly(file.path);
  }
};
