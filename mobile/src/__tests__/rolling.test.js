import { segmentsToWords, generateRollingWindow } from '@utils/rolling';

describe('rolling captions', () => {
  test('splits a segment into evenly timed words', () => {
    expect(segmentsToWords([{ startMs: 0, endMs: 900, text: ' a  b c ' }])).toEqual([
      { text: 'a', startMs: 0, endMs: 300 },
      { text: 'b', startMs: 300, endMs: 600 },
      { text: 'c', startMs: 600, endMs: 900 },
    ]);
  });

  test('windows grow to N words and then restart', () => {
    const words = ['a', 'b', 'c'].map((text, i) => ({ text, startMs: i * 100, endMs: (i + 1) * 100 }));
    const events = generateRollingWindow(words, 2);
    expect(events.map((e) => e.text)).toEqual(['a', 'a b', 'c']);
    expect(events.map((e) => e.newestIdx)).toEqual([0, 1, 0]);
  });

  test('matches the backend for the same input', () => {
    const words = segmentsToWords([{ startMs: 0, endMs: 1000, text: 'one two three four five' }]);
    const events = generateRollingWindow(words, 3);
    expect(events).toHaveLength(5);
    expect(events[3].visibleWords).toEqual(['four']);
    expect(events[4].endMs).toBe(1000);
  });

  test('empty input gives no events', () => {
    expect(generateRollingWindow([], 3)).toEqual([]);
  });
});
