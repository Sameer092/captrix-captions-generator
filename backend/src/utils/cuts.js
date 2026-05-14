/**
 * Frame-by-frame cuts.
 *
 * The user defines N "cut ranges" — windows of the source video to remove.
 * The kept pieces are concatenated, and caption events are reindexed onto
 * the new continuous timeline:
 *   - events fully inside a cut are dropped
 *   - events fully past a cut are shifted left by the cut's duration
 *   - events that straddle a cut boundary are clipped (we drop the part
 *     inside the cut and keep the part outside)
 *
 * `cuts` is an array of `{ startMs, endMs }` in SOURCE-video time.
 * Cuts MUST be sorted and non-overlapping (the route normalises them).
 */

/** Sort + merge overlapping cut ranges. */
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

/**
 * Map a SOURCE-time millisecond into OUTPUT-time, returning null if it
 * falls inside any cut.
 */
const mapTime = (ms, cuts) => {
  let shift = 0;
  for (const c of cuts) {
    if (ms < c.startMs) break;
    if (ms < c.endMs) return null; // inside a cut
    shift += c.endMs - c.startMs;
  }
  return ms - shift;
};

/**
 * Apply cuts to a list of caption events. Returns a NEW array on the
 * post-cut timeline.
 */
export const applyCutsToEvents = (events, rawCuts) => {
  const cuts = normaliseCuts(rawCuts);
  if (cuts.length === 0) return events;
  const out = [];
  for (const ev of events) {
    let s = ev.startMs;
    let e = ev.endMs;
    for (const c of cuts) {
      if (e <= c.startMs) break; // event ends before this cut, nothing to do
      if (s >= c.endMs) continue; // event starts after this cut, just shift later
      // overlapping: clip to outside the cut. If the event straddles the
      // cut, prefer the LEFT side (most subtitles are short — a straddle
      // means the cut chops it; keep what came before the cut).
      if (s < c.startMs && e > c.endMs) {
        e = c.startMs;
      } else if (s < c.startMs) {
        e = c.startMs;
      } else if (e > c.endMs) {
        s = c.endMs;
      } else {
        // fully inside the cut: drop
        s = e = -1;
        break;
      }
    }
    if (s < 0 || s >= e) continue;
    const ms = mapTime(s, cuts);
    const me = mapTime(e - 1, cuts); // end - 1 so a touch on a boundary doesn't go null
    if (ms == null || me == null) continue;
    out.push({ ...ev, startMs: ms, endMs: me + 1 });
  }
  return out;
};

/**
 * Same shift, applied to a flat words[] array.
 */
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

/**
 * Compute the kept ranges (the inverse of cuts within [0, totalMs]). The
 * ffmpeg concat builder uses these directly.
 */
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
