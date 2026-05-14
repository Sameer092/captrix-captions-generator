/**
 * Generate an ASS (Advanced SubStation Alpha) subtitle file from caption
 * segments. ASS lets us bake style into the file itself, so the ffmpeg
 * `subtitles` filter doesn't need any `force_style=...` argument — which
 * dodges every comma/equals/colon escaping problem ffmpeg's filter parser
 * has with inline styling.
 *
 * Colour format: ASS uses &HAABBGGRR (note: alpha 00 = OPAQUE, FF = transparent).
 * In overrides like \1c& the alpha byte is omitted: &HBBGGRR.
 */

import { resolveStyle, animationOverride } from './styles.js';

const msToAss = (ms) => {
  const totalCs = Math.round(ms / 10); // centiseconds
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

/**
 * Escape a single line of caption text for ASS. ASS treats `{...}` as
 * style-override braces and `\N` as a hard line break.
 */
const escapeAssText = (text) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/\r?\n/g, '\\N')
    .trim();

export const segmentsToAss = (segments, opts = {}) => {
  // resolveStyle takes the user-facing CaptionStyle (preset, hex colours,
  // size, position) and returns concrete ASS Style fields plus the BBGGRR
  // override for the highlight colour.
  const style = resolveStyle(opts.captionStyle);
  const playResX = opts.playResX || 1280;
  const playResY = opts.playResY || 720;
  const highlightOverride = style.highlightOverride;
  // If the user dragged the caption to a custom spot, every event gets a
  // `\an5\pos(x,y)` prefix that overrides the style's alignment+margin.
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
      style.italic ?? 0, // italic
      0, // underline
      0, // strikeout
      100, // scaleX
      100, // scaleY
      0, // spacing
      0, // angle
      style.borderStyle,
      style.outline,
      style.shadow,
      style.alignment,
      style.marginL,
      style.marginR,
      style.marginV,
      1, // encoding (1 = default)
    ].join(','),
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ].join('\n');

  // Per-segment position override. If a segment carries `customPosition`
  // we emit \an5\pos for THAT line; otherwise if it carries a `position`
  // preset we map to alignment + appropriate Y. Falls back to the global
  // posPrefix (which is empty when no global drag was set).
  const segmentPrefix = (s) => {
    if (s.customPosition) {
      const x = Math.round(s.customPosition.xPct * playResX);
      const y = Math.round(s.customPosition.yPct * playResY);
      return `{\\an5\\pos(${x},${y})}`;
    }
    if (s.position) {
      const align = { top: 8, middle: 5, bottom: 2 }[s.position] ?? 2;
      // For top / bottom keep the default margin from Style; we just
      // override alignment. Middle re-anchors to centre.
      if (s.position === 'middle') {
        return `{\\an5\\pos(${Math.round(playResX / 2)},${Math.round(
          playResY / 2
        )})}`;
      }
      return `{\\an${align}}`;
    }
    return posPrefix;
  };

  const events = segments
    .map((s) => {
      const start = msToAss(s.startMs);
      const end = msToAss(s.endMs);
      const body =
        Array.isArray(s.visibleWords) && s.visibleWords.length > 0
          ? renderRollingBody(
              s.visibleWords,
              s.newestIdx ?? s.visibleWords.length - 1,
              highlightOverride,
              style.animation
            )
          : escapeAssText(s.text);
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${segmentPrefix(
        s
      )}${body}`;
    })
    .join('\n');

  return header + '\n' + events + '\n';
};

/**
 * Build the ASS-formatted body of one rolling event:
 *   - older words render plain white (already animated in on previous events)
 *   - the newest word renders in YELLOW with a spring-style scale animation:
 *       starts at 75% scale, overshoots to 110% by 50ms, settles to 100% by 130ms
 *   - everything fades in over 60ms to mask boundary seams between events
 *
 * Override codes used:
 *   \fad(in,out)   container fade
 *   \1c&Hxx&       primary colour (BBGGRR, no alpha)
 *   \alpha&Hxx&    primary alpha (00 opaque .. FF transparent)
 *   \fscx \fscy    horizontal/vertical scale, % of font size
 *   \t(t1,t2, ...) animate listed overrides linearly between t1 and t2 ms
 *   \r             reset to the line style for following text
 */
const renderRollingBody = (
  visibleWords,
  newestIdx,
  highlightOverride,
  animation = 'pop'
) => {
  const escaped = visibleWords.map(escapeAssText);
  if (escaped.length === 0) return '';
  const idx = Math.max(0, Math.min(escaped.length - 1, newestIdx));
  const olderWords = escaped.slice(0, idx);
  const newWord = escaped[idx];

  const olderPart = olderWords.length > 0 ? olderWords.join(' ') + ' ' : '';
  const animOverride = animationOverride(animation, highlightOverride);
  const reset = '{\\r}';

  // \fad(60,0) gives a soft 60ms in-fade on the whole caption — covers
  // any 1-frame seam between consecutive rolling events.
  return `{\\fad(60,0)}${olderPart}{${animOverride}}${newWord}${reset}`;
};
