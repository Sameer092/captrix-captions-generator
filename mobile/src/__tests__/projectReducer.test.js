import reducer from '@store/Project/reducers';

const run = (actions) =>
  [{ type: '@@INIT' }, ...actions].reduce((state, action) => reducer(state, action), undefined).project.get('current');

const project = {
  id: 'p1',
  segments: [
    { id: 's1', startMs: 0, endMs: 1000, text: 'one' },
    { id: 's2', startMs: 1000, endMs: 2000, text: 'two' },
  ],
  words: [
    { id: 'w1', startMs: 0, endMs: 500, text: 'one' },
    { id: 'w2', startMs: 1200, endMs: 1800, text: 'two' },
  ],
};

describe('Project reducer', () => {
  test('starts with no project and ignores edits until one is set', () => {
    expect(run([{ type: 'PROJECT_ADD_CUT', payload: { startMs: 0, endMs: 10 } }])).toBeNull();
  });

  test('updates the text of one segment only', () => {
    const current = run([
      { type: 'PROJECT_SET', payload: project },
      { type: 'PROJECT_UPDATE_SEGMENT', payload: { id: 's2', patch: { text: 'TWO' } } },
    ]);
    expect(current.segments.map((s) => s.text)).toEqual(['one', 'TWO']);
    expect(project.segments[1].text).toBe('two');
  });

  test('a segment position is copied to the words inside that segment', () => {
    const current = run([
      { type: 'PROJECT_SET', payload: project },
      { type: 'PROJECT_SET_SEGMENT_POSITION', payload: { id: 's2', position: 'top' } },
    ]);
    expect(current.segments[1].position).toBe('top');
    expect(current.words.map((w) => w.position)).toEqual([undefined, 'top']);
  });

  test('trim values are floored and never negative', () => {
    const current = run([
      { type: 'PROJECT_SET', payload: project },
      { type: 'PROJECT_SET_TRIM', payload: { startMs: -20.5, endMs: 1500.9 } },
    ]);
    expect([current.trimStartMs, current.trimEndMs]).toEqual([0, 1500]);
  });

  test('cuts can be added, changed, removed and cleared', () => {
    const withCut = run([
      { type: 'PROJECT_SET', payload: project },
      { type: 'PROJECT_ADD_CUT', payload: { startMs: 100, endMs: 300 } },
    ]);
    expect(withCut.cuts).toHaveLength(1);
    const id = withCut.cuts[0].id;

    const base = [{ type: 'PROJECT_SET', payload: withCut }];
    const updated = run([...base, { type: 'PROJECT_UPDATE_CUT', payload: { id, patch: { endMs: 400 } } }]);
    expect(updated.cuts[0]).toMatchObject({ startMs: 100, endMs: 400 });
    expect(run([...base, { type: 'PROJECT_REMOVE_CUT', payload: id }]).cuts).toEqual([]);
    expect(run([...base, { type: 'PROJECT_CLEAR_CUTS' }]).cuts).toEqual([]);
  });
});
