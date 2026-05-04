import Constants from 'expo-constants';
import { getCurrentIdToken } from '@/services/auth';
import type { CaptionSegment } from '@/types';

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;
const BASE_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL ||
  extra.backendUrl ||
  'http://localhost:4000';

const authHeaders = async (): Promise<Record<string, string>> => {
  const token = await getCurrentIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const ping = async (): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
};

/**
 * Upload a local video to the backend for caption generation. The backend
 * will run whisper.cpp locally and return word-level / segment-level
 * timestamps.
 */
export const transcribeVideo = async (
  localUri: string,
  language?: string
): Promise<{ language: string; segments: CaptionSegment[] }> => {
  const form = new FormData();
  // @ts-ignore — RN's FormData accepts {uri, name, type}
  form.append('video', {
    uri: localUri,
    name: 'input.mp4',
    type: 'video/mp4',
  });
  if (language) form.append('language', language);

  const res = await fetch(`${BASE_URL}/transcribe`, {
    method: 'POST',
    headers: {
      ...(await authHeaders()),
    },
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Transcribe failed: ${res.status} ${text}`);
  }
  return res.json();
};

/**
 * Ask the backend to burn the captions into the video losslessly. Returns
 * a URL to the rendered file on the backend (which the client then
 * downloads / saves to gallery).
 */
export const exportVideo = async (
  localUri: string,
  segments: CaptionSegment[]
): Promise<{ url: string }> => {
  const form = new FormData();
  // @ts-ignore
  form.append('video', {
    uri: localUri,
    name: 'input.mp4',
    type: 'video/mp4',
  });
  form.append('segments', JSON.stringify(segments));

  const res = await fetch(`${BASE_URL}/export`, {
    method: 'POST',
    headers: {
      ...(await authHeaders()),
    },
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Export failed: ${res.status} ${text}`);
  }
  const data = (await res.json()) as { file: string };
  return { url: `${BASE_URL}${data.file}` };
};
