export const applyTrim = (events, trimStartMs = 0, trimEndMs = 0) => {
  const start = Math.max(0, Math.floor(trimStartMs || 0));
  const end = trimEndMs ? Math.floor(trimEndMs) : Infinity;
  if (start === 0 && end === Infinity) return events;

  const out = [];
  for (const ev of events) {
    if (ev.endMs <= start) continue;
    if (ev.startMs >= end) continue;
    const newStart = Math.max(0, ev.startMs - start);
    const newEnd = Math.max(newStart + 1, Math.min(ev.endMs, end) - start);
    out.push({ ...ev, startMs: newStart, endMs: newEnd });
  }
  return out;
};

export const applyTrimToWords = (words, trimStartMs = 0, trimEndMs = 0) => {
  const start = Math.max(0, Math.floor(trimStartMs || 0));
  const end = trimEndMs ? Math.floor(trimEndMs) : Infinity;
  if (start === 0 && end === Infinity) return words;
  const out = [];
  for (const w of words) {
    if (w.endMs <= start || w.startMs >= end) continue;
    out.push({
      ...w,
      startMs: Math.max(0, w.startMs - start),
      endMs: Math.max(1, Math.min(w.endMs, end) - start),
    });
  }
  return out;
};
