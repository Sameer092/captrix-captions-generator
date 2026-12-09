import {
  signIn as signInApi,
  signUp as signUpApi,
  signInWithGoogleIdToken as googleApi,
  signOut as signOutApi,
} from './api';

const setUser = (user) => (dispatch) => {
  dispatch({ type: 'SET_USER', payload: user });
};

const setReady = (ready) => (dispatch) => {
  dispatch({ type: 'AUTH_READY', payload: ready });
};

const signIn = (credentials) => () => signInApi(credentials);

const signUp = (payload) => () => signUpApi(payload);

const signInWithGoogle = (idToken) => () => googleApi(idToken);

const signOut = () => async (dispatch) => {
  await signOutApi();
  dispatch({ type: 'RESET_STATE' });
  dispatch({ type: 'SET_USER', payload: null });
};

export { setUser, setReady, signIn, signUp, signInWithGoogle, signOut };
