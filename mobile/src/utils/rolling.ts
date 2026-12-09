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

export const generateRollingWindow = (words, n) => {
  if (!words.length) return [];
  const N = Math.max(1, Math.min(20, n));
  const events = [];
  for (let i = 0; i < words.length; i++) {
    const start = words[i].startMs;
    const end = i < words.length - 1 ? words[i + 1].startMs : words[i].endMs;
    if (end <= start) continue;
    const chunkStart = Math.floor(i / N) * N;
    const slice = words.slice(chunkStart, i + 1).map((w) => w.text);
    const anchor = words[chunkStart] || {};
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
