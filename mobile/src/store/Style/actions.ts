const setStyle = (style) => (dispatch) => {
  dispatch({ type: 'STYLE_SET', payload: style });
};

const patchStyle = (patch) => (dispatch) => {
  dispatch({ type: 'STYLE_PATCH', payload: patch });
};

const applyPreset = (key) => (dispatch) => {
  dispatch({ type: 'STYLE_APPLY_PRESET', payload: key });
};

const setAutoEmoji = (autoEmoji) => (dispatch) => {
  dispatch({ type: 'STYLE_AUTO_EMOJI', payload: autoEmoji });
};

const resetStyle = () => (dispatch) => {
  dispatch({ type: 'STYLE_RESET' });
};

export { setStyle, patchStyle, applyPreset, setAutoEmoji, resetStyle };
