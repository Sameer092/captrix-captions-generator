import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/config/firebase';

export type UploadProgress = (pct: number) => void;

/**
 * Upload a local file URI (file:// from expo-file-system or expo-image-picker)
 * to Firebase Storage. Returns the public download URL.
 */
export const uploadVideo = async (
  uid: string,
  localUri: string,
  onProgress?: UploadProgress
): Promise<string> => {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const filename = `videos/${uid}/${Date.now()}.mp4`;
  const storageRef = ref(storage, filename);
  const task = uploadBytesResumable(storageRef, blob, {
    contentType: 'video/mp4',
  });

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        const pct = (snap.bytesTransferred / snap.totalBytes) * 100;
        onProgress?.(pct);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
};
