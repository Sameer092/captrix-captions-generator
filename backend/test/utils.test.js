import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { segmentsToAss } from '../src/utils/ass.js';
import { resolveStyle, hexToAssColor, hexToAssOverride } from '../src/utils/styles.js';
import { normaliseCuts, applyCutsToEvents, applyCutsToWords, keptRanges } from '../src/utils/cuts.js';
import { applyTrim, applyTrimToWords } from '../src/utils/trim.js';
import { segmentsToWords, generateRollingWindow } from '../src/utils/rolling.js';
import { groupWordsIntoSentences } from '../src/utils/group.js';
import { decorateText, decorateWords } from '../src/utils/emojis.js';
import { devToHinglish, hasDevanagari } from '../src/utils/transliterate.js';
import { segmentsToSrt } from '../src/utils/srt.js';
import { buildExportPlan } from '../src/controllers/exportController.js';
import { JobQueue, QueueFullError } from '../src/services/queue.js';

const dialogues = (ass) => ass.split('\n').filter((l) => l.startsWith('Dialogue:'));

describe('ASS subtitles', () => {
  test('formats times as h:mm:ss.cc', () => {
    const ass = segmentsToAss([{ startMs: 3723450, endMs: 3725000, text: 'hi' }]);
    assert.match(dialogues(ass)[0], /^Dialogue: 0,1:02:03\.45,1:02:05\.00,Default/);
  });

  test('turns braces into parentheses and newlines into \\N', () => {
    const ass = segmentsToAss([{ startMs: 0, endMs: 1000, text: '{\\b1}a\nb' }]);
    assert.equal(dialogues(ass).length, 1);
    assert.ok(dialogues(ass)[0].endsWith('(\\\\b1)a\\Nb'));
  });

  test('rolling events highlight only the newest word', () => {
    const ass = segmentsToAss([
      { startMs: 0, endMs: 500, text: 'one two', visibleWords: ['one', 'two'], newestIdx: 1 },
    ]);
    const line = dialogues(ass)[0];
    assert.match(line, /one \{\\1c&H00EAFF&/);
    assert.ok(line.endsWith('two{\\r}'));
  });

  test('per-segment position overrides the style position', () => {
    const ass = segmentsToAss([{ startMs: 0, endMs: 500, text: 'x', position: 'top' }]);
    assert.match(dialogues(ass)[0], /\{\\an8\}x$/);
  });

  test('custom position is scaled to the 1280x720 canvas', () => {
    const ass = segmentsToAss([
      { startMs: 0, endMs: 500, text: 'x', customPosition: { xPct: 0.5, yPct: 0.25 } },
    ]);
    assert.match(dialogues(ass)[0], /\{\\an5\\pos\(640,180\)\}x$/);
  });
});

describe('styles', () => {
  test('hex colours are converted to BGR', () => {
    assert.equal(hexToAssColor('#FF8800'), '&H000088FF');
    assert.equal(hexToAssOverride('#FF8800'), '&H0088FF&');
  });

  test('an invalid colour falls back to white', () => {
    assert.equal(hexToAssColor('red;drop'), '&H00FFFFFF');
  });

  test('unknown preset and animation fall back to defaults', () => {
    const style = resolveStyle({ preset: 'nope', animation: 'explode' });
    assert.equal(style.animation, 'pop');
    assert.equal(style.fontName, 'Helvetica');
  });

  test('an unsafe font name falls back to Helvetica', () => {
    assert.equal(resolveStyle({ fontFamily: 'Arial,10\nDialogue:' }).fontName, 'Helvetica');
    assert.equal(resolveStyle({ fontFamily: 'Bebas Neue' }).fontName, 'Bebas Neue');
  });

  test('box style switches border style and back colour', () => {
    const style = resolveStyle({ preset: 'bold-box' });
    assert.equal(style.borderStyle, 3);
    assert.equal(style.backColour, '&H80000000');
  });
});

describe('cuts', () => {
  test('sorts, drops empty cuts and merges overlaps', () => {
    assert.deepEqual(
      normaliseCuts([
        { startMs: 500, endMs: 900 },
        { startMs: 100, endMs: 600 },
        { startMs: 2000, endMs: 2000 },
      ]),
      [{ startMs: 100, endMs: 900 }],
    );
  });

  test('events after a cut shift earlier by the cut length', () => {
    const out = applyCutsToEvents(
      [{ startMs: 3000, endMs: 4000, text: 'a' }],
      [{ startMs: 1000, endMs: 2000 }],
    );
    assert.deepEqual(out, [{ startMs: 2000, endMs: 3000, text: 'a' }]);
  });

  test('events fully inside a cut are dropped', () => {
    const out = applyCutsToEvents(
      [{ startMs: 1200, endMs: 1800, text: 'a' }],
      [{ startMs: 1000, endMs: 2000 }],
    );
    assert.deepEqual(out, []);
  });

  test('an event that overlaps the start of a cut is shortened', () => {
    const out = applyCutsToEvents(
      [{ startMs: 500, endMs: 1500, text: 'a' }],
      [{ startMs: 1000, endMs: 2000 }],
    );
    assert.deepEqual(out, [{ startMs: 500, endMs: 1000, text: 'a' }]);
  });

  test('words inside a cut are dropped and later words shift', () => {
    const out = applyCutsToWords(
      [
        { startMs: 0, endMs: 400, text: 'a' },
        { startMs: 1100, endMs: 1400, text: 'b' },
        { startMs: 2500, endMs: 2900, text: 'c' },
      ],
      [{ startMs: 1000, endMs: 2000 }],
    );
    assert.deepEqual(
      out.map((w) => [w.text, w.startMs, w.endMs]),
      [
        ['a', 0, 400],
        ['c', 1500, 1900],
      ],
    );
  });

  test('kept ranges are the gaps between cuts', () => {
    assert.deepEqual(keptRanges(5000, [{ startMs: 1000, endMs: 2000 }]), [
      { startMs: 0, endMs: 1000 },
      { startMs: 2000, endMs: 5000 },
    ]);
    assert.deepEqual(keptRanges(5000, []), [{ startMs: 0, endMs: 5000 }]);
  });
});

describe('trim', () => {
  const events = [
    { startMs: 0, endMs: 1000, text: 'a' },
    { startMs: 1000, endMs: 3000, text: 'b' },
    { startMs: 3000, endMs: 4000, text: 'c' },
  ];

  test('no trim returns the same events', () => {
    assert.equal(applyTrim(events, 0, 0), events);
  });

  test('drops events outside the window and rebases the rest', () => {
    assert.deepEqual(applyTrim(events, 1500, 2500), [{ startMs: 0, endMs: 1000, text: 'b' }]);
  });

  test('words are trimmed the same way', () => {
    assert.deepEqual(applyTrimToWords(events, 1000, 0), [
      { startMs: 0, endMs: 2000, text: 'b' },
      { startMs: 2000, endMs: 3000, text: 'c' },
    ]);
  });
});

describe('rolling captions', () => {
  test('segments are split into evenly timed words', () => {
    assert.deepEqual(segmentsToWords([{ startMs: 0, endMs: 900, text: ' a  b c ' }]), [
      { text: 'a', startMs: 0, endMs: 300 },
      { text: 'b', startMs: 300, endMs: 600 },
      { text: 'c', startMs: 600, endMs: 900 },
    ]);
  });

  test('windows grow to N words and then restart', () => {
    const words = ['a', 'b', 'c'].map((text, i) => ({
      text,
      startMs: i * 100,
      endMs: (i + 1) * 100,
    }));
    const events = generateRollingWindow(words, 2);
    assert.deepEqual(
      events.map((e) => e.text),
      ['a', 'a b', 'c'],
    );
    assert.deepEqual(
      events.map((e) => e.newestIdx),
      [0, 1, 0],
    );
  });

  test('zero-length words are skipped and empty input returns nothing', () => {
    assert.deepEqual(generateRollingWindow([], 3), []);
    const events = generateRollingWindow(
      [
        { text: 'a', startMs: 0, endMs: 0 },
        { text: 'b', startMs: 0, endMs: 100 },
      ],
      3,
    );
    assert.deepEqual(
      events.map((e) => e.text),
      ['a b'],
    );
  });
});

describe('sentence grouping', () => {
  const word = (text, startMs, endMs) => ({ text, startMs, endMs });

  test('breaks on punctuation, long pauses and the word limit', () => {
    const groups = groupWordsIntoSentences(
      [word('Hi.', 0, 100), word('there', 100, 200), word('late', 1000, 1100), word('x', 1100, 1200)],
      { maxWords: 2 },
    );
    assert.deepEqual(
      groups.map((g) => g.text),
      ['Hi.', 'there', 'late x'],
    );
    assert.deepEqual([groups[2].startMs, groups[2].endMs], [1000, 1200]);
  });

  test('empty input returns no groups', () => {
    assert.deepEqual(groupWordsIntoSentences([]), []);
  });
});

describe('emoji and transliteration', () => {
  test('adds one emoji for the first matching rule', () => {
    assert.equal(decorateText('so much money'), 'so much money 💰');
    assert.equal(decorateText('nothing here'), 'nothing here');
  });

  test('decorates only the first matching word and does not mutate input', () => {
    const words = [{ text: 'big' }, { text: 'money' }, { text: 'money' }];
    const out = decorateWords(words);
    assert.deepEqual(
      out.map((w) => w.text),
      ['big', 'money 💰', 'money'],
    );
    assert.equal(words[1].text, 'money');
  });

  test('Devanagari becomes lower-case Latin, Latin text is untouched', () => {
    assert.equal(hasDevanagari('नमस्ते'), true);
    const out = devToHinglish('नमस्ते');
    assert.equal(hasDevanagari(out), false);
    assert.equal(out, out.toLowerCase());
    assert.equal(devToHinglish('hello'), 'hello');
  });
});

describe('SRT', () => {
  test('formats cues with comma milliseconds', () => {
    assert.equal(
      segmentsToSrt([{ startMs: 61001, endMs: 62500, text: 'hi' }]),
      '1\n00:01:01,001 --> 00:01:02,500\nhi\n',
    );
  });
});

describe('export plan', () => {
  const base = {
    segments: [
      { startMs: 0, endMs: 1000, text: 'one two' },
      { startMs: 3000, endMs: 4000, text: 'three four' },
    ],
    words: [],
    style: null,
    cuts: [],
    wordsPerCaption: 0,
    trimStartMs: 0,
    trimEndMs: 0,
    autoEmoji: false,
  };

  test('full-sentence mode keeps segments as they are', () => {
    const plan = buildExportPlan(base);
    assert.equal(plan.finalSegments.length, 2);
    assert.equal(plan.kept, null);
  });

  test('a cut inside the trim window produces kept ranges in source time', () => {
    const plan = buildExportPlan({
      ...base,
      trimStartMs: 500,
      trimEndMs: 4000,
      cuts: [{ startMs: 1500, endMs: 2500 }],
    });
    assert.deepEqual(plan.kept, [
      { startMs: 500, endMs: 1500 },
      { startMs: 2500, endMs: 4000 },
    ]);
    assert.deepEqual(
      plan.finalSegments.map((s) => [s.startMs, s.endMs]),
      [
        [0, 500],
        [1500, 2500],
      ],
    );
  });

  test('rolling mode builds one event per word', () => {
    const plan = buildExportPlan({ ...base, wordsPerCaption: 2 });
    assert.equal(plan.finalSegments.length, 4);
    assert.deepEqual(plan.finalSegments[1].visibleWords, ['one', 'two']);
  });
});

describe('job queue', () => {
  test('runs jobs up to the concurrency limit and rejects when full', async () => {
    const queue = new JobQueue('t', 1, 1);
    let release;
    const first = queue.enqueue(() => new Promise((resolve) => (release = resolve)));
    const second = queue.enqueue(async () => 'second');
    await assert.rejects(queue.enqueue(async () => 'third'), QueueFullError);
    assert.equal(queue.active, 1);
    assert.equal(queue.pending, 1);
    release('first');
    assert.equal(await first, 'first');
    assert.equal(await second, 'second');
  });

  test('a failing job rejects its promise and the queue keeps going', async () => {
    const queue = new JobQueue('t', 1, 5);
    await assert.rejects(
      queue.enqueue(async () => {
        throw new Error('boom');
      }),
      /boom/,
    );
    assert.equal(await queue.enqueue(async () => 'ok'), 'ok');
  });
});
