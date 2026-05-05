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
 * Build rolling-window caption events. Output is consumed by ass.js to emit
 * proper styling (the newest word is animated/highlighted).
 *
 * For window size N, the displayed text grows up to N words then slides:
 *   [w1]
 *   [w1 w2]
 *   [w1 w2 w3]
 *   ...
 *   [w1 .. wN]
 *   [w2 .. wN+1]   ← oldest word drops off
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
    const winStart = Math.max(0, i - N + 1);
    const visible = words.slice(winStart, i + 1).map((w) => w.text);
    events.push({
      id: `roll_${i}`,
      startMs: start,
      endMs: end,
      text: visible.join(' '),         // plain text (used for non-animated rendering)
      visibleWords: visible,           // each word, so renderers can style them
      newestIdx: visible.length - 1,   // index of the just-spoken word
    });
  }
  return events;
};
