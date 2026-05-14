/**
 * Caption style schema. The mobile app sends one of these objects with
 * the export request; we serialize it into ASS Style + per-event overrides.
 *
 * MUST stay in sync with mobile/src/config/captionPresets.ts.
 */

const ANIMATIONS = new Set([
  'pop', 'bounce', 'punch', 'fade', 'glow', 'rotate',
  'shake', 'wave', 'rise',
]);

const baseProto = {
  fontFamily: 'Helvetica',
  fontSize: 'md',
  position: 'bottom',
  animation: 'pop',
  highlightColor: '#FFEA00',
  baseColor: '#FFFFFF',
  outlineColor: '#000000',
  showBox: false,
  bold: true,
  italic: false,
};

export const PRESETS = {
  'tiktok-yellow': { ...baseProto, preset: 'tiktok-yellow' },
  'minimal-white': {
    ...baseProto,
    preset: 'minimal-white',
    animation: 'fade',
    highlightColor: '#FFFFFF',
  },
  'bold-box': {
    ...baseProto,
    preset: 'bold-box',
    showBox: true,
  },
  'highlight-pink': {
    ...baseProto,
    preset: 'highlight-pink',
    highlightColor: '#FF3B7C',
  },
  'karaoke-green': {
    ...baseProto,
    preset: 'karaoke-green',
    highlightColor: '#3FE07A',
  },
  'punch-it': {
    ...baseProto,
    preset: 'punch-it',
    fontFamily: 'Arial Black',
    fontSize: 'lg',
    position: 'middle',
    animation: 'punch',
    highlightColor: '#FF4242',
  },
  cinema: {
    ...baseProto,
    preset: 'cinema',
    fontFamily: 'Georgia',
    fontSize: 'sm',
    animation: 'fade',
    highlightColor: '#FFFFFF',
    bold: false,
    italic: true,
  },
  'neon-glow': {
    ...baseProto,
    preset: 'neon-glow',
    animation: 'glow',
    highlightColor: '#3FB6FF',
    outlineColor: '#001A33',
  },
  'pop-star': {
    ...baseProto,
    preset: 'pop-star',
    fontFamily: 'Comic Sans MS',
    fontSize: 'lg',
    animation: 'bounce',
    highlightColor: '#FF3B7C',
  },
  headline: {
    ...baseProto,
    preset: 'headline',
    fontFamily: 'Impact',
    fontSize: 'xl',
    position: 'middle',
    animation: 'punch',
    highlightColor: '#FFEA00',
  },
  'old-school': {
    ...baseProto,
    preset: 'old-school',
    fontFamily: 'Courier New',
    animation: 'rotate',
    highlightColor: '#3FE07A',
    showBox: true,
  },
};

const FONT_SIZE_PX = { xs: 28, sm: 40, md: 56, lg: 72, xl: 88 };
const ALIGNMENT = { top: 8, middle: 5, bottom: 2 };
const MARGIN_V = { top: 80, middle: 0, bottom: 140 };

const normalize = (style) => {
  const base = PRESETS[style?.preset] || PRESETS['tiktok-yellow'];
  const merged = { ...base, ...style };
  if (!ANIMATIONS.has(merged.animation)) merged.animation = 'pop';
  return merged;
};

/** Convert hex `#RRGGBB` → ASS `&HAABBGGRR` (alpha 00 = opaque). */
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

export const resolveStyle = (style) => {
  const s = normalize(style);
  let customPos = null;
  if (
    s.customPosition &&
    typeof s.customPosition.xPct === 'number' &&
    typeof s.customPosition.yPct === 'number'
  ) {
    customPos = {
      xPx: Math.round(s.customPosition.xPct * 1280),
      yPx: Math.round(s.customPosition.yPct * 720),
    };
  }
  return {
    fontName: s.fontFamily || 'Helvetica',
    fontSize: FONT_SIZE_PX[s.fontSize] || FONT_SIZE_PX.md,
    primaryColour: hexToAssColor(s.baseColor),
    secondaryColour: '&H000000FF',
    outlineColour: hexToAssColor(s.outlineColor),
    backColour: s.showBox ? '&H80000000' : '&H00000000',
    bold: s.bold ? 1 : 0,
    italic: s.italic ? 1 : 0,
    borderStyle: s.showBox ? 3 : 1,
    outline: s.showBox ? 12 : 4,
    shadow: s.animation === 'glow' ? 2 : 0,
    alignment: ALIGNMENT[s.position] || ALIGNMENT.bottom,
    marginL: 60,
    marginR: 60,
    marginV: MARGIN_V[s.position] ?? MARGIN_V.bottom,
    highlightOverride: hexToAssOverride(s.highlightColor),
    animation: s.animation,
    customPos,
  };
};

/**
 * Build the ASS override block for the newest word given an animation type.
 * Returns the override prefix (no curly braces — caller wraps).
 *
 * Each animation runs over ~140 ms total so it fits inside the shortest
 * realistic word duration.
 */
export const animationOverride = (animation, highlightOverride) => {
  const colour = highlightOverride ? `\\1c${highlightOverride}` : '';
  switch (animation) {
    case 'bounce':
      return (
        `${colour}\\alpha&HFF&\\fscx60\\fscy60` +
        '\\t(0,55,\\alpha&H00&\\fscx130\\fscy130)' +
        '\\t(55,90,\\fscx95\\fscy95)' +
        '\\t(90,140,\\fscx100\\fscy100)'
      );
    case 'punch':
      return (
        `${colour}\\alpha&HFF&\\fscx160\\fscy160` +
        '\\t(0,40,\\alpha&H00&)' +
        '\\t(0,120,\\fscx100\\fscy100)'
      );
    case 'fade':
      return `${colour}\\alpha&HFF&\\t(0,180,\\alpha&H00&)`;
    case 'glow':
      // \blur and \shad combined: starts blurry + transparent, settles.
      return (
        `${colour}\\alpha&HFF&\\blur8\\bord6` +
        '\\t(0,200,\\alpha&H00&\\blur0\\bord4)'
      );
    case 'rotate':
      return (
        `${colour}\\alpha&HFF&\\frz-18\\fscx80\\fscy80` +
        '\\t(0,150,\\alpha&H00&\\frz0\\fscx100\\fscy100)'
      );
    case 'shake':
      // Rotation jitter that runs while the word is on screen.
      return (
        `${colour}\\alpha&HFF&\\fscx100\\fscy100` +
        '\\t(0,40,\\alpha&H00&)' +
        '\\t(0,80,\\frz-6)' +
        '\\t(80,160,\\frz6)' +
        '\\t(160,240,\\frz-4)' +
        '\\t(240,320,\\frz0)'
      );
    case 'wave':
      // Vertical scale oscillation — text appears to "breathe" in.
      return (
        `${colour}\\alpha&HFF&\\fscx100\\fscy70` +
        '\\t(0,80,\\alpha&H00&\\fscy115)' +
        '\\t(80,160,\\fscy95)' +
        '\\t(160,220,\\fscy100)'
      );
    case 'rise':
      // Vertical scale grows from 0 to 100 — fakes a slide-up from below
      // because the text grows upward from its baseline anchor.
      return (
        `${colour}\\alpha&HFF&\\fscx105\\fscy0` +
        '\\t(0,160,\\alpha&H00&\\fscx100\\fscy100)'
      );
    case 'pop':
    default:
      return (
        `${colour}\\alpha&HFF&\\fscx75\\fscy75` +
        '\\t(0,55,\\alpha&H00&\\fscx112\\fscy112)' +
        '\\t(55,140,\\fscx100\\fscy100)'
      );
  }
};
