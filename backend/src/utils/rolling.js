/**
 * Rolling-window caption generation (TikTok / Reels style).
 *
 * `words` is an array of { text, startMs, endMs } already produced by
 * whisper.cpp at word-level resolution (`-ml 1 -sow`). We use those true
 * per-word timestamps directly so captions stay in sync with the speaker.
 */

/**
 * Split sentence-level segments into individual words, distributing time
 * uniformly. Used as a fallback when the client doesn't send a word-level
 * array (e.g. older mobile builds).
 */
export const segmentsToWords = (segments) => {
  const words = [];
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
 * Build chunked caption events. Words are grouped into N-word chunks.
 * Each chunk fills word-by-word (newest word is highlighted in yellow);
 * when a chunk is FULL, the next chunk starts FRESH on a new line —
 * old words clear off, new line begins.
 *
 * For chunk size N, the displayed text over time looks like:
 *   [w1]                 ← yellow: w1
 *   [w1 w2]              ← yellow: w2
 *   [w1 w2 w3]           ← yellow: w3
 *   [w1 w2 w3 w4]        ← yellow: w4   (chunk full)
 *   [w5]                 ← yellow: w5   (chunk 2 starts FRESH)
 *   [w5 w6]
 *   [w5 w6 w7]
 *   [w5 w6 w7 w8]
 */
export const generateRollingWindow = (words, n) => {
  if (!Array.isArray(words) || words.length === 0) return [];
  const N = Math.max(1, Math.min(20, Number(n) || 5));
  const events = [];
  for (let i = 0; i < words.length; i++) {
    const start = words[i].startMs;
    const end =
      i < words.length - 1 ? words[i + 1].startMs : words[i].endMs;
    if (end <= start) continue;
    // CHUNKED: visible window starts at the beginning of the current
    // N-word chunk, not at i-N+1. When `i` crosses an N-th boundary the
    // window resets to a single word — that's the "new line" behaviour.
    const chunkStart = Math.floor(i / N) * N;
    const visible = words.slice(chunkStart, i + 1).map((w) => w.text);
    // Carry per-CHUNK position overrides through to the rolling event.
    // (We use the first word in the chunk as the carrier — segments[]
    // drive editor UI but rolling events come from words[], so we look
    // up the chunk-anchor word's overrides here.)
    const anchor = words[chunkStart] || {};
    events.push({
      id: `roll_${i}`,
      startMs: start,
      endMs: end,
      text: visible.join(' '),
      visibleWords: visible,
      newestIdx: visible.length - 1,
      position: anchor.position,
      customPosition: anchor.customPosition,
    });
  }
  return events;
};
