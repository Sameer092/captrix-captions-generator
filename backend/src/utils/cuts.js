export const normaliseCuts = (cuts) => {
  if (!Array.isArray(cuts) || cuts.length === 0) return [];
  const filtered = cuts
    .map((c) => ({
      startMs: Math.max(0, Math.floor(c.startMs)),
      endMs: Math.max(0, Math.floor(c.endMs)),
    }))
    .filter((c) => c.endMs > c.startMs)
    .sort((a, b) => a.startMs - b.startMs);
  const merged = [];
  for (const c of filtered) {
    const last = merged[merged.length - 1];
    if (last && c.startMs <= last.endMs) {
      last.endMs = Math.max(last.endMs, c.endMs);
    } else {
      merged.push({ ...c });
    }
  }
  return merged;
};

const mapTime = (ms, cuts) => {
  let shift = 0;
  for (const c of cuts) {
    if (ms < c.startMs) break;
    if (ms < c.endMs) return null;
    shift += c.endMs - c.startMs;
  }
  return ms - shift;
};

export const applyCutsToEvents = (events, rawCuts) => {
  const cuts = normaliseCuts(rawCuts);
  if (cuts.length === 0) return events;
  const out = [];
  for (const ev of events) {
    let s = ev.startMs;
    let e = ev.endMs;
    for (const c of cuts) {
      if (e <= c.startMs) break;
      if (s >= c.endMs) continue;
      if (s < c.startMs && e > c.endMs) {
        e = c.startMs;
      } else if (s < c.startMs) {
        e = c.startMs;
      } else if (e > c.endMs) {
        s = c.endMs;
      } else {
        s = e = -1;
        break;
      }
    }
    if (s < 0 || s >= e) continue;
    const ms = mapTime(s, cuts);
    const me = mapTime(e - 1, cuts);
    if (ms == null || me == null) continue;
    out.push({ ...ev, startMs: ms, endMs: me + 1 });
  }
  return out;
};

export const applyCutsToWords = (words, rawCuts) => {
  const cuts = normaliseCuts(rawCuts);
  if (cuts.length === 0) return words;
  const out = [];
  for (const w of words) {
    let inCut = false;
    for (const c of cuts) {
      if (w.startMs >= c.startMs && w.endMs <= c.endMs) {
        inCut = true;
        break;
      }
    }
    if (inCut) continue;
    const s = mapTime(w.startMs, cuts);
    const e = mapTime(Math.max(w.startMs, w.endMs - 1), cuts);
    if (s == null || e == null) continue;
    out.push({ ...w, startMs: s, endMs: e + 1 });
  }
  return out;
};

export const keptRanges = (totalMs, rawCuts) => {
  const cuts = normaliseCuts(rawCuts);
  if (cuts.length === 0) return [{ startMs: 0, endMs: totalMs }];
  const out = [];
  let cursor = 0;
  for (const c of cuts) {
    if (c.startMs > cursor) {
      out.push({ startMs: cursor, endMs: Math.min(c.startMs, totalMs) });
    }
    cursor = Math.max(cursor, c.endMs);
  }
  if (cursor < totalMs) out.push({ startMs: cursor, endMs: totalMs });
  return out;
};
