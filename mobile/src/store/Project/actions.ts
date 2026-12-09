import { transcribeVideo, exportVideo } from './api';

const setProject = (project) => (dispatch) => {
  dispatch({ type: 'PROJECT_SET', payload: project });
};

const setSegments = (segments) => (dispatch) => {
  dispatch({ type: 'PROJECT_SET_SEGMENTS', payload: segments });
};

const updateSegment = (id, patch) => (dispatch) => {
  dispatch({ type: 'PROJECT_UPDATE_SEGMENT', payload: { id, patch } });
};

const setSegmentPosition = (id, position) => (dispatch) => {
  dispatch({ type: 'PROJECT_SET_SEGMENT_POSITION', payload: { id, position } });
};

const setRemoteUrl = (url) => (dispatch) => {
  dispatch({ type: 'PROJECT_SET_REMOTE_URL', payload: url });
};

const setTrim = (startMs, endMs) => (dispatch) => {
  dispatch({ type: 'PROJECT_SET_TRIM', payload: { startMs, endMs } });
};

const addCut = (startMs, endMs) => (dispatch) => {
  dispatch({ type: 'PROJECT_ADD_CUT', payload: { startMs, endMs } });
};

const updateCut = (id, patch) => (dispatch) => {
  dispatch({ type: 'PROJECT_UPDATE_CUT', payload: { id, patch } });
};

const removeCut = (id) => (dispatch) => {
  dispatch({ type: 'PROJECT_REMOVE_CUT', payload: id });
};

const clearCuts = () => (dispatch) => {
  dispatch({ type: 'PROJECT_CLEAR_CUTS' });
};

const transcribe = (localUri, opts) => () => transcribeVideo(localUri, opts);

const exportProject = (localUri, segments, opts) => () =>
  exportVideo(localUri, segments, opts);

export {
  setProject,
  setSegments,
  updateSegment,
  setSegmentPosition,
  setRemoteUrl,
  setTrim,
  addCut,
  updateCut,
  removeCut,
  clearCuts,
  transcribe,
  exportProject,
};
