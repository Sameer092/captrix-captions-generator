import type { CaptionStyle, CaptionPreset } from '@/types';

/**
 * Presets MUST stay in sync with backend/src/utils/styles.js so the in-app
 * preview matches the burned-in export.
 */
export const PRESETS: Record<Exclude<CaptionPreset, 'custom'>, CaptionStyle> = {
  'tiktok-yellow': {
    preset: 'tiktok-yellow',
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
  },
  'minimal-white': {
    preset: 'minimal-white',
    fontFamily: 'Helvetica',
    fontSize: 'md',
    position: 'bottom',
    animation: 'fade',
    highlightColor: '#FFFFFF',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  'bold-box': {
    preset: 'bold-box',
    fontFamily: 'Helvetica',
    fontSize: 'md',
    position: 'bottom',
    animation: 'pop',
    highlightColor: '#FFEA00',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: true,
    bold: true,
    italic: false,
  },
  'highlight-pink': {
    preset: 'highlight-pink',
    fontFamily: 'Helvetica',
    fontSize: 'md',
    position: 'bottom',
    animation: 'pop',
    highlightColor: '#FF3B7C',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  'karaoke-green': {
    preset: 'karaoke-green',
    fontFamily: 'Helvetica',
    fontSize: 'md',
    position: 'bottom',
    animation: 'pop',
    highlightColor: '#3FE07A',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  'punch-it': {
    preset: 'punch-it',
    fontFamily: 'Arial Black',
    fontSize: 'lg',
    position: 'middle',
    animation: 'punch',
    highlightColor: '#FF4242',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  cinema: {
    preset: 'cinema',
    fontFamily: 'Georgia',
    fontSize: 'sm',
    position: 'bottom',
    animation: 'fade',
    highlightColor: '#FFFFFF',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: false,
    italic: true,
  },
  'neon-glow': {
    preset: 'neon-glow',
    fontFamily: 'Helvetica',
    fontSize: 'md',
    position: 'bottom',
    animation: 'glow',
    highlightColor: '#3FB6FF',
    baseColor: '#FFFFFF',
    outlineColor: '#001A33',
    showBox: false,
    bold: true,
    italic: false,
  },
  'pop-star': {
    preset: 'pop-star',
    fontFamily: 'Comic Sans MS',
    fontSize: 'lg',
    position: 'bottom',
    animation: 'bounce',
    highlightColor: '#FF3B7C',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  headline: {
    preset: 'headline',
    fontFamily: 'Impact',
    fontSize: 'xl',
    position: 'middle',
    animation: 'punch',
    highlightColor: '#FFEA00',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: false,
    bold: true,
    italic: false,
  },
  'old-school': {
    preset: 'old-school',
    fontFamily: 'Courier New',
    fontSize: 'md',
    position: 'bottom',
    animation: 'rotate',
    highlightColor: '#3FE07A',
    baseColor: '#FFFFFF',
    outlineColor: '#000000',
    showBox: true,
    bold: true,
    italic: false,
  },
};

export const PRESET_LIST: Array<{ key: CaptionPreset; label: string }> = [
  { key: 'tiktok-yellow', label: 'TikTok Yellow' },
  { key: 'highlight-pink', label: 'Pink Pop' },
  { key: 'karaoke-green', label: 'Karaoke' },
  { key: 'bold-box', label: 'Bold Box' },
  { key: 'minimal-white', label: 'Minimal' },
  { key: 'punch-it', label: 'Punch It' },
  { key: 'cinema', label: 'Cinema' },
  { key: 'neon-glow', label: 'Neon' },
  { key: 'pop-star', label: 'Pop Star' },
  { key: 'headline', label: 'Headline' },
  { key: 'old-school', label: 'Old School' },
];

export const ANIMATION_LIST: Array<{ key: import('@/types').CaptionAnimation; label: string }> = [
  { key: 'pop', label: 'Pop' },
  { key: 'bounce', label: 'Bounce' },
  { key: 'punch', label: 'Punch' },
  { key: 'fade', label: 'Fade' },
  { key: 'glow', label: 'Glow' },
  { key: 'rotate', label: 'Tilt' },
  { key: 'shake', label: 'Shake' },
  { key: 'wave', label: 'Wave' },
  { key: 'rise', label: 'Rise' },
];

export const FONT_LIST: Array<{ key: import('@/types').CaptionFontFamily; label: string }> = [
  // Bundled stylish — these load identically on iOS + Android via expo-font
  { key: 'Inter', label: 'Inter' },
  { key: 'Poppins', label: 'Poppins' },
  { key: 'Bebas Neue', label: 'Bebas Neue' },
  { key: 'Permanent Marker', label: 'Marker' },
  { key: 'Pacifico', label: 'Pacifico' },
  // System fonts (iOS shows the actual face; Android falls back to default)
  { key: 'Helvetica', label: 'Helvetica' },
  { key: 'Avenir Next', label: 'Avenir' },
  { key: 'Futura', label: 'Futura' },
  { key: 'Optima', label: 'Optima' },
  { key: 'Trebuchet MS', label: 'Trebuchet' },
  { key: 'Tahoma', label: 'Tahoma' },
  { key: 'Verdana', label: 'Verdana' },
  { key: 'Arial', label: 'Arial' },
  { key: 'Arial Black', label: 'Arial Black' },
  { key: 'Impact', label: 'Impact' },
  { key: 'Comic Sans MS', label: 'Comic Sans' },
  { key: 'Marker Felt', label: 'Marker Felt' },
  { key: 'Courier New', label: 'Courier' },
  { key: 'Georgia', label: 'Georgia' },
  { key: 'Times New Roman', label: 'Times' },
];

import { Platform } from 'react-native';
import type { CaptionFontFamily } from '@/types';

/**
 * The font names we send to the BACKEND are real names libass resolves on
 * macOS (Helvetica, Arial Black, Impact, etc.). React Native's preview
 * runs on the user's PHONE — Android doesn't ship Helvetica/Verdana/
 * Comic Sans/Impact, so passing those names triggers warnings and the
 * font silently falls back to the system default anyway.
 *
 * This map gives RN a platform-safe equivalent so the in-app preview
 * looks reasonable. The exported video is unaffected — that uses the
 * original CaptionStyle.fontFamily.
 */
/**
 * Font names we ship to the BACKEND are real macOS / libass-resolvable
 * names. The PHONE-SIDE preview only has the OS's built-in fonts, plus
 * any TTFs we've bundled via expo-font. Everything else falls back to
 * the system default. We rely on fontWeight to convey "Black/Impact"
 * heaviness without naming a missing font.
 */
const BUNDLED_FONTS = new Set<CaptionFontFamily>([
  'Inter',
  'Poppins',
  'Bebas Neue',
  'Permanent Marker',
  'Pacifico',
]);

export const previewFontFamily = (
  family: CaptionFontFamily
): string | undefined => {
  // Bundled via expo-font on both platforms.
  if (BUNDLED_FONTS.has(family)) return family;
  if (Platform.OS === 'ios') return family;
  // Android: only the small set built into the OS is safe. Everything
  // else returns undefined so RN uses the system default — no warnings.
  switch (family) {
    case 'Courier New':
      return 'monospace';
    case 'Georgia':
    case 'Times New Roman':
      return 'serif';
    default:
      return undefined; // system default sans
  }
};

export const HIGHLIGHT_PALETTE: string[] = [
  '#FFEA00', // yellow
  '#FF3B7C', // pink
  '#3FE07A', // lime
  '#3FB6FF', // sky blue
  '#FF8A00', // orange
  '#7C5CFF', // purple
  '#FF4242', // red
  '#FFFFFF', // plain white
];

export const FONT_SIZE_PX: Record<string, number> = {
  xs: 13,
  sm: 17,
  md: 22,
  lg: 28,
  xl: 36,
};

export const DEFAULT_STYLE: CaptionStyle = PRESETS['tiktok-yellow'];
