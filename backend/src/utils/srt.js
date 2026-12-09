export const segmentsToSrt = (segments) =>
  segments
    .map((s, i) => `${i + 1}\n${msToSrt(s.startMs)} --> ${msToSrt(s.endMs)}\n${s.text}\n`)
    .join('\n');

const msToSrt = (ms) => {
  const totalSec = Math.floor(ms / 1000);
  const milli = ms - totalSec * 1000;
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${pad(h, 2)}:${pad(m, 2)}:${pad(s, 2)},${pad(milli, 3)}`;
};

const pad = (n, w) => String(n).padStart(w, '0');
