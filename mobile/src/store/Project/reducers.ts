import { combineReducers } from 'redux';
import { Map } from 'immutable';
import { newId } from '@utils/utilities';

const initialMap = {
  current: null,
};

const touch = (project, changes) => ({ ...project, ...changes, updatedAt: Date.now() });

function applySegmentPosition(project, id, position) {
  const segments = project.segments.map((s) =>
    s.id === id ? { ...s, position: position ?? undefined, customPosition: undefined } : s,
  );
  const target = project.segments.find((s) => s.id === id);
  const words = (project.words ?? []).map((w) => {
    if (!target) return w;
    if (w.startMs >= target.startMs && w.endMs <= target.endMs) {
      return { ...w, position: position ?? undefined, customPosition: undefined };
    }
    return w;
  });
  return touch(project, { segments, words });
}

function project(state = Map(initialMap), action) {
  const current = state.get('current');

  switch (action.type) {
    case 'PROJECT_SET':
      return state.set('current', action.payload);
    case 'PROJECT_SET_SEGMENTS':
      if (!current) return state;
      return state.set('current', touch(current, { segments: action.payload }));
    case 'PROJECT_UPDATE_SEGMENT': {
      if (!current) return state;
      const segments = current.segments.map((s) =>
        s.id === action.payload.id ? { ...s, ...action.payload.patch } : s,
      );
      return state.set('current', touch(current, { segments }));
    }
    case 'PROJECT_SET_SEGMENT_POSITION':
      if (!current) return state;
      return state.set(
        'current',
        applySegmentPosition(current, action.payload.id, action.payload.position),
      );
    case 'PROJECT_SET_REMOTE_URL':
      if (!current) return state;
      return state.set('current', touch(current, { remoteVideoUrl: action.payload }));
    case 'PROJECT_SET_TRIM':
      if (!current) return state;
      return state.set(
        'current',
        touch(current, {
          trimStartMs: Math.max(0, Math.floor(action.payload.startMs)),
          trimEndMs: Math.max(0, Math.floor(action.payload.endMs)),
        }),
      );
    case 'PROJECT_ADD_CUT': {
      if (!current) return state;
      const cuts = [
        ...(current.cuts ?? []),
        {
          id: newId('cut'),
          startMs: Math.max(0, Math.floor(action.payload.startMs)),
          endMs: Math.max(0, Math.floor(action.payload.endMs)),
        },
      ];
      return state.set('current', touch(current, { cuts }));
    }
    case 'PROJECT_UPDATE_CUT': {
      if (!current || !current.cuts) return state;
      const cuts = current.cuts.map((c) =>
        c.id === action.payload.id ? { ...c, ...action.payload.patch } : c,
      );
      return state.set('current', touch(current, { cuts }));
    }
    case 'PROJECT_REMOVE_CUT': {
      if (!current || !current.cuts) return state;
      const cuts = current.cuts.filter((c) => c.id !== action.payload);
      return state.set('current', touch(current, { cuts }));
    }
    case 'PROJECT_CLEAR_CUTS':
      if (!current) return state;
      return state.set('current', touch(current, { cuts: [] }));
    default:
      return state;
  }
}

export default combineReducers({ project });
