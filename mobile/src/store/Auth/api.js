import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { auth } from '@library/firebase';

export const toAppUser = (u) =>
  u
    ? {
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        photoURL: u.photoURL,
        providerId: u.providerData?.[0]?.providerId ?? null,
      }
    : null;

export function onAuthStateChange(callback) {
  return onAuthStateChanged(auth, (u) => callback(toAppUser(u)));
}

export async function signIn({ email, password }) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return toAppUser(cred.user);
}

export async function signUp({ email, password, displayName }) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) await updateProfile(cred.user, { displayName });
  return toAppUser(cred.user);
}

export async function signInWithGoogleIdToken(idToken) {
  const credential = GoogleAuthProvider.credential(idToken);
  const cred = await signInWithCredential(auth, credential);
  return toAppUser(cred.user);
}

export async function signOut() {
  await firebaseSignOut(auth);
}

export async function getIdToken() {
  const u = auth.currentUser;
  if (!u) return null;
  return u.getIdToken();
}
