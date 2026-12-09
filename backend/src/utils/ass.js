import { resolveStyle, animationOverride } from './styles.js';

const msToAss = (ms) => {
  const totalCs = Math.round(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  return (
    h +
    ':' +
    String(m).padStart(2, '0') +
    ':' +
    String(s).padStart(2, '0') +
    '.' +
    String(cs).padStart(2, '0')
  );
};

const escapeAssText = (text) =>
  String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/\r?\n/g, '\\N')
    .trim();

export const segmentsToAss = (segments, opts = {}) => {
  const style = resolveStyle(opts.captionStyle);
  const playResX = opts.playResX || 1280;
  const playResY = opts.playResY || 720;
  const highlightOverride = style.highlightOverride;
  const posPrefix = style.customPos
    ? `{\\an5\\pos(${style.customPos.xPx},${style.customPos.yPx})}`
    : '';

  const header = [
    '[Script Info]',
    'ScriptType: v4.00+',
    'WrapStyle: 2',
    'ScaledBorderAndShadow: yes',
    `PlayResX: ${playResX}`,
    `PlayResY: ${playResY}`,
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    [
      'Style: Default',
      style.fontName,
      style.fontSize,
      style.primaryColour,
      style.secondaryColour,
      style.outlineColour,
      style.backColour,
      style.bold,
      style.italic ?? 0,
      0,
      0,
      100,
      100,
      0,
      0,
      style.borderStyle,
      style.outline,
      style.shadow,
      style.alignment,
      style.marginL,
      style.marginR,
      style.marginV,
      1,
    ].join(','),
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ].join('\n');

  const segmentPrefix = (s) => {
    if (s.customPosition) {
      const x = Math.round(s.customPosition.xPct * playResX);
      const y = Math.round(s.customPosition.yPct * playResY);
      return `{\\an5\\pos(${x},${y})}`;
    }
    if (s.position) {
      const align = { top: 8, middle: 5, bottom: 2 }[s.position] ?? 2;
      if (s.position === 'middle') {
        return `{\\an5\\pos(${Math.round(playResX / 2)},${Math.round(playResY / 2)})}`;
      }
      return `{\\an${align}}`;
    }
    return posPrefix;
  };

  const events = segments
    .map((s) => {
      const start = msToAss(Number(s.startMs) || 0);
      const end = msToAss(Number(s.endMs) || 0);
      const body =
        Array.isArray(s.visibleWords) && s.visibleWords.length > 0
          ? renderRollingBody(
              s.visibleWords,
              s.newestIdx ?? s.visibleWords.length - 1,
              highlightOverride,
              style.animation,
            )
          : escapeAssText(s.text);
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${segmentPrefix(s)}${body}`;
    })
    .join('\n');

  return header + '\n' + events + '\n';
};

const renderRollingBody = (visibleWords, newestIdx, highlightOverride, animation = 'pop') => {
  const escaped = visibleWords.map(escapeAssText);
  if (escaped.length === 0) return '';
  const idx = Math.max(0, Math.min(escaped.length - 1, newestIdx));
  const olderWords = escaped.slice(0, idx);
  const newWord = escaped[idx];

  const olderPart = olderWords.length > 0 ? olderWords.join(' ') + ' ' : '';
  const animOverride = animationOverride(animation, highlightOverride);
  const reset = '{\\r}';

  return `{\\fad(60,0)}${olderPart}{${animOverride}}${newWord}${reset}`;
};
