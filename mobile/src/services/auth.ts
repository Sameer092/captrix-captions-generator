import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '@/config/firebase';
import type { AppUser } from '@/types';

const toAppUser = (u: FirebaseUser | null): AppUser | null =>
  u
    ? {
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        photoURL: u.photoURL,
      }
    : null;

export const subscribeToAuthChanges = (cb: (user: AppUser | null) => void) =>
  onAuthStateChanged(auth, (u) => cb(toAppUser(u)));

export const signUpWithEmail = async (
  email: string,
  password: string,
  displayName?: string
) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  return toAppUser(cred.user);
};

export const signInWithEmail = async (email: string, password: string) => {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return toAppUser(cred.user);
};

export const signOut = () => firebaseSignOut(auth);

/**
 * Call this after expo-auth-session returns a Google ID token.
 */
export const signInWithGoogleIdToken = async (idToken: string) => {
  const credential = GoogleAuthProvider.credential(idToken);
  const cred = await signInWithCredential(auth, credential);
  return toAppUser(cred.user);
};

export const getCurrentIdToken = async (): Promise<string | null> => {
  const u = auth.currentUser;
  if (!u) return null;
  return await u.getIdToken();
};
