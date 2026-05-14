import type { CaptionSegment, WordTiming } from '@/types';

/**
 * Mirrors backend/src/utils/rolling.js so that the in-app preview shows
 * exactly what the exported video will show.
 */

export const segmentsToWords = (segments: CaptionSegment[]): WordTiming[] => {
  const words: WordTiming[] = [];
  for (const seg of segments) {
    const tokens = (seg.text || '').trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const span = Math.max(1, seg.endMs - seg.startMs);
    const per = span / tokens.length;
    for (let i = 0; i < tokens.length; i++) {
      words.push({
        text: tokens[i],
        startMs: Math.round(seg.startMs + i * per),
        endMs: Math.round(seg.startMs + (i + 1) * per),
      });
    }
  }
  return words;
};

/**
 * Chunked caption build-up. Mirrors backend/src/utils/rolling.js so the
 * in-app preview matches the burned export. Each N-word chunk fills word
 * by word; when full, the next chunk starts fresh (no sliding window).
 */
export const generateRollingWindow = (
  words: WordTiming[],
  n: number
): CaptionSegment[] => {
  if (!words.length) return [];
  const N = Math.max(1, Math.min(20, n));
  const events: CaptionSegment[] = [];
  for (let i = 0; i < words.length; i++) {
    const start = words[i].startMs;
    const end =
      i < words.length - 1 ? words[i + 1].startMs : words[i].endMs;
    if (end <= start) continue;
    const chunkStart = Math.floor(i / N) * N;
    const slice = words.slice(chunkStart, i + 1).map((w) => w.text);
    const anchor: any = words[chunkStart] || {};
    events.push({
      id: `roll_${i}`,
      startMs: start,
      endMs: end,
      text: slice.join(' '),
      visibleWords: slice,
      newestIdx: slice.length - 1,
      position: anchor.position,
      customPosition: anchor.customPosition,
    });
  }
  return events;
};
