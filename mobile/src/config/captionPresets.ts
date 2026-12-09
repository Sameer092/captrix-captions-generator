import { Platform } from 'react-native';

export const PRESETS = {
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

export const PRESET_LIST = [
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

export const ANIMATION_LIST = [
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

export const FONT_LIST = [
  { key: 'Inter', label: 'Inter' },
  { key: 'Poppins', label: 'Poppins' },
  { key: 'Bebas Neue', label: 'Bebas Neue' },
  { key: 'Permanent Marker', label: 'Marker' },
  { key: 'Pacifico', label: 'Pacifico' },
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

const BUNDLED_FONTS = new Set([
  'Inter',
  'Poppins',
  'Bebas Neue',
  'Permanent Marker',
  'Pacifico',
]);

export const previewFontFamily = (family) => {
  if (BUNDLED_FONTS.has(family)) return family;
  if (Platform.OS === 'ios') return family;
  switch (family) {
    case 'Courier New':
      return 'monospace';
    case 'Georgia':
    case 'Times New Roman':
      return 'serif';
    default:
      return undefined;
  }
};

export const HIGHLIGHT_PALETTE = [
  '#FFEA00',
  '#FF3B7C',
  '#3FE07A',
  '#3FB6FF',
  '#FF8A00',
  '#7C5CFF',
  '#FF4242',
  '#FFFFFF',
];

export const DEFAULT_STYLE = PRESETS['tiktok-yellow'];
