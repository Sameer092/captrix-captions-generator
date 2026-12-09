import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  sendPasswordResetEmail,
  deleteUser,
} from 'firebase/auth';
import { collection, deleteDoc, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '@library/firebase';

const RECENT_SIGN_IN_MS = 4 * 60 * 1000;

const reauthError = () => {
  const error = new Error('Sign out, sign in again, then delete your account.');
  error.code = 'auth/requires-recent-login';
  return error;
};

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

export async function sendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (e) {
    if (e.code !== 'auth/user-not-found') throw e;
  }
}

export async function deleteAccount() {
  const u = auth.currentUser;
  if (!u) throw new Error('You are not signed in.');

  const lastSignIn = Date.parse(u.metadata?.lastSignInTime ?? '');
  if (!Number.isFinite(lastSignIn) || Date.now() - lastSignIn > RECENT_SIGN_IN_MS) {
    throw reauthError();
  }

  const owned = await getDocs(query(collection(db, 'projects'), where('ownerUid', '==', u.uid)));
  await Promise.all(owned.docs.map((d) => deleteDoc(d.ref)));

  try {
    await deleteUser(u);
  } catch (e) {
    if (e.code === 'auth/requires-recent-login') throw reauthError();
    throw e;
  }
}

export async function getIdToken() {
  const u = auth.currentUser;
  if (!u) return null;
  return u.getIdToken();
}
