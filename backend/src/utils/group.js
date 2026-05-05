/**
 * Group word-level segments back into sentence-like chunks for the editor
 * to display. Heuristics:
 *   - Cap at maxWords words per group (default 8)
 *   - Break early on a long pause between words (default 600 ms)
 *   - Break early when a word ends in `.`, `!`, or `?`
 */
export const groupWordsIntoSentences = (words, opts = {}) => {
  const maxWords = opts.maxWords || 8;
  const pauseMs = opts.pauseMs || 600;
  if (!Array.isArray(words) || words.length === 0) return [];

  const groups = [];
  let buf = [];

  const flush = () => {
    if (buf.length === 0) return;
    groups.push({
      id: `seg_${groups.length}`,
      startMs: buf[0].startMs,
      endMs: buf[buf.length - 1].endMs,
      text: buf.map((w) => w.text).join(' '),
    });
    buf = [];
  };

  for (const w of words) {
    if (buf.length === 0) {
      buf.push(w);
      continue;
    }
    const last = buf[buf.length - 1];
    const pause = w.startMs - last.endMs;
    const reachedMax = buf.length >= maxWords;
    const endsWithPunct = /[.!?]$/.test(last.text);
    if (reachedMax || pause > pauseMs || endsWithPunct) {
      flush();
    }
    buf.push(w);
  }
  flush();
  return groups;
};
