import { combineReducers } from 'redux';
import { Map } from 'immutable';
import { DEFAULT_STYLE, PRESETS } from '@config/captionPresets';

const initialMap = {
  style: { ...DEFAULT_STYLE },
  autoEmoji: false,
  wordsPerCaption: 5,
};

const CUSTOM_KEYS = [
  'highlightColor',
  'baseColor',
  'outlineColor',
  'showBox',
  'bold',
  'italic',
  'animation',
  'fontFamily',
  'fontSize',
];

function patch(current, changes) {
  const next = { ...current, ...changes };
  if (CUSTOM_KEYS.some((key) => changes[key] !== undefined)) {
    next.preset = 'custom';
  }
  if (changes.position !== undefined) {
    next.customPosition = undefined;
  }
  return next;
}

function applyPreset(current, key) {
  const preset = PRESETS[key];
  if (!preset) return current;
  return { ...preset, fontSize: current.fontSize, position: current.position };
}

function style(state = Map(initialMap), action) {
  switch (action.type) {
    case 'STYLE_SET':
      return state.set('style', action.payload);
    case 'STYLE_PATCH':
      return state.set('style', patch(state.get('style'), action.payload));
    case 'STYLE_APPLY_PRESET':
      return state.set('style', applyPreset(state.get('style'), action.payload));
    case 'STYLE_WORDS_PER_CAPTION':
      return state.set('wordsPerCaption', action.payload);
    case 'STYLE_AUTO_EMOJI':
      return state.set('autoEmoji', action.payload);
    case 'STYLE_RESET':
      return state.set('style', { ...DEFAULT_STYLE });
    default:
      return state;
  }
}

export default combineReducers({ style });
