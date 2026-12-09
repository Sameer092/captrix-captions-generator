import { combineReducers } from 'redux';
import { Map } from 'immutable';

const initialMap = {
  online: true,
};

function common(state = Map(initialMap), action) {
  switch (action.type) {
    case 'SET_ONLINE':
      return state.set('online', action.payload);
    default:
      return state;
  }
}

export default combineReducers({ common });
