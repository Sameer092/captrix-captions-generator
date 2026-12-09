const setOnline = (online) => (dispatch) => {
  dispatch({ type: 'SET_ONLINE', payload: online });
};

export { setOnline };
