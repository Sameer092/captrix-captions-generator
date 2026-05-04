/**
 * Generate an ASS (Advanced SubStation Alpha) subtitle file from caption
 * segments. ASS lets us bake style into the file itself, so the ffmpeg
 * `subtitles` filter doesn't need any `force_style=...` argument — which
 * dodges every comma/equals/colon escaping problem ffmpeg's filter parser
 * has with inline styling.
 *
 * Colour format: ASS uses &HAABBGGRR (note: alpha 00 = OPAQUE, FF = transparent).
 */

const DEFAULT_STYLE = {
  fontName: 'Arial',
  fontSize: 32,
  // White text, opaque
  primaryColour: '&H00FFFFFF',
  // Outline colour (black, opaque)
  outlineColour: '&H00000000',
  // Background fill colour (used when BorderStyle=3); semi-transparent black
  backColour: '&H80000000',
  bold: 1,
  // BorderStyle 3 = "opaque box" behind the text. Outline 1 = a thin box.
  borderStyle: 3,
  outline: 2,
  shadow: 0,
  // 2 = bottom-center
  alignment: 2,
  marginL: 40,
  marginR: 40,
  // Distance from the bottom edge in script-resolution units
  marginV: 80,
};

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
  const style = { ...DEFAULT_STYLE, ...(opts.style || {}) };
  const playResX = opts.playResX || 1280;
  const playResY = opts.playResY || 720;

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
      '&H000000FF',
      style.outlineColour,
      style.backColour,
      style.bold,
      0, // italic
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

  const events = segments
    .map((s) => {
      const start = msToAss(s.startMs);
      const end = msToAss(s.endMs);
      const text = escapeAssText(s.text);
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${text}`;
    })
    .join('\n');

  return header + '\n' + events + '\n';
};
