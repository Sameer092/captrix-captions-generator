import reducer from '@store/Style/reducers';
import { DEFAULT_STYLE, PRESETS } from '@config/captionPresets';

const run = (actions) => [{ type: '@@INIT' }, ...actions].reduce((state, action) => reducer(state, action), undefined).style;

describe('Style reducer', () => {
  test('starts with the default style and 5 words per caption', () => {
    const state = run([]);
    expect(state.get('style')).toEqual(DEFAULT_STYLE);
    expect(state.get('wordsPerCaption')).toBe(5);
    expect(state.get('autoEmoji')).toBe(false);
  });

  test('changing a colour marks the style as custom', () => {
    const style = run([{ type: 'STYLE_PATCH', payload: { highlightColor: '#123456' } }]).get('style');
    expect(style.highlightColor).toBe('#123456');
    expect(style.preset).toBe('custom');
  });

  test('changing position clears a dragged custom position', () => {
    const style = run([
      { type: 'STYLE_PATCH', payload: { customPosition: { xPct: 0.2, yPct: 0.3 } } },
      { type: 'STYLE_PATCH', payload: { position: 'top' } },
    ]).get('style');
    expect(style.position).toBe('top');
    expect(style.customPosition).toBeUndefined();
  });

  test('applying a preset keeps the chosen size and position', () => {
    const style = run([
      { type: 'STYLE_PATCH', payload: { fontSize: 'xl', position: 'top' } },
      { type: 'STYLE_APPLY_PRESET', payload: 'cinema' },
    ]).get('style');
    expect(style.fontFamily).toBe(PRESETS.cinema.fontFamily);
    expect(style.fontSize).toBe('xl');
    expect(style.position).toBe('top');
  });

  test('an unknown preset changes nothing', () => {
    expect(run([{ type: 'STYLE_APPLY_PRESET', payload: 'nope' }]).get('style')).toEqual(DEFAULT_STYLE);
  });

  test('words per caption is stored', () => {
    expect(run([{ type: 'STYLE_WORDS_PER_CAPTION', payload: 3 }]).get('wordsPerCaption')).toBe(3);
  });
});
