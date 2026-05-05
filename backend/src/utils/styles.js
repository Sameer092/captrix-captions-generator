/**
 * Caption style schema. The mobile app sends one of these objects with
 * the export request; we serialize it into ASS Style + per-event overrides.
 *
 * @typedef {Object} CaptionStyle
 * @property {string} preset            "tiktok-yellow" | "minimal-white" | "bold-box" | "highlight-pink" | "karaoke-green" | "custom"
 * @property {"sm"|"md"|"lg"|"xl"} fontSize
 * @property {"top"|"middle"|"bottom"} position
 * @property {string} highlightColor    hex (#RRGGBB)
 * @property {string} baseColor         hex (#RRGGBB)
 * @property {string} outlineColor      hex (#RRGGBB)
 * @property {boolean} showBox          render a semi-transparent box behind text
 * @property {boolean} bold
 */

export const PRESETS = {
  'tiktok-yellow': {
    preset: 'tiktok-yellow',
    fontSize: 'md',
    position: 'bottom',
    highlightColor: '#FFEA00',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
  },
  'minimal-white': {
    preset: 'minimal-white',
    fontSize: 'md',
    position: 'bottom',
    highlightColor: '#FFFFFF', // no colour change, just the pop animation
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
  },
  'bold-box': {
    preset: 'bold-box',
    fontSize: 'md',
    position: 'bottom',
    highlightColor: '#FFEA00',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: true,
    bold: true,
  },
  'highlight-pink': {
    preset: 'highlight-pink',
    fontSize: 'md',
    position: 'bottom',
    highlightColor: '#FF3B7C',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
  },
  'karaoke-green': {
    preset: 'karaoke-green',
    fontSize: 'md',
    position: 'bottom',
    highlightColor: '#3FE07A',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
  },
};

const FONT_SIZE_PX = { sm: 40, md: 56, lg: 72, xl: 88 };
const ALIGNMENT = { top: 8, middle: 5, bottom: 2 };
// Vertical margin from frame edge in script-resolution units (PlayResY=720).
// For middle alignment, MarginV is ignored.
const MARGIN_V = { top: 80, middle: 0, bottom: 140 };

const normalize = (style) => {
  const base = PRESETS[style?.preset] || PRESETS['tiktok-yellow'];
  return { ...base, ...style };
};

/**
 * Convert hex `#RRGGBB` → ASS `&HAABBGGRR` (alpha 00 = opaque).
 * Returns the full primary-colour form used in the Style line.
 */
export const hexToAssColor = (hex, alpha = '00') => {
  const m = String(hex || '#FFFFFF').match(/^#?([0-9a-f]{6})$/i);
  const rgb = m ? m[1].toUpperCase() : 'FFFFFF';
  const r = rgb.slice(0, 2);
  const g = rgb.slice(2, 4);
  const b = rgb.slice(4, 6);
  return `&H${alpha}${b}${g}${r}`;
};

/** BBGGRR-only form (no alpha byte) used inside override codes like \1c& */
export const hexToAssOverride = (hex) => {
  const m = String(hex || '#FFFFFF').match(/^#?([0-9a-f]{6})$/i);
  const rgb = m ? m[1].toUpperCase() : 'FFFFFF';
  const r = rgb.slice(0, 2);
  const g = rgb.slice(2, 4);
  const b = rgb.slice(4, 6);
  return `&H${b}${g}${r}&`;
};

/**
 * Convert a CaptionStyle into the concrete fields the ASS generator needs.
 */
export const resolveStyle = (style) => {
  const s = normalize(style);
  return {
    fontName: 'Helvetica',
    fontSize: FONT_SIZE_PX[s.fontSize] || FONT_SIZE_PX.md,
    primaryColour: hexToAssColor(s.baseColor),
    secondaryColour: '&H000000FF',
    outlineColour: hexToAssColor(s.outlineColor),
    // For BorderStyle=3 (box), BackColour fills the box and Outline becomes
    // the box's padding thickness. We want a generous semi-transparent box
    // behind the text — so a wider Outline value makes the box bigger.
    backColour: s.showBox ? '&H80000000' : '&H00000000',
    bold: s.bold ? 1 : 0,
    borderStyle: s.showBox ? 3 : 1, // 3 = opaque box, 1 = outline only
    outline: s.showBox ? 12 : 4,
    shadow: 0,
    alignment: ALIGNMENT[s.position] || ALIGNMENT.bottom,
    marginL: 60,
    marginR: 60,
    marginV: MARGIN_V[s.position] ?? MARGIN_V.bottom,
    // Pass the highlight colour through so per-event overrides can use it.
    highlightOverride: hexToAssOverride(s.highlightColor),
  };
};
