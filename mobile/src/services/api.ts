import Constants from 'expo-constants';
import { getCurrentIdToken } from '@/services/auth';
import type {
  CaptionSegment,
  CaptionStyle,
  CutRange,
  WordTiming,
} from '@/types';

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
  opts: {
    language?: string;
    captionStartMs?: number;
    captionEndMs?: number;
  } = {}
): Promise<{
  language: string;
  segments: CaptionSegment[];
  words: WordTiming[];
  captionStartMs: number;
  captionEndMs: number;
}> => {
  const form = new FormData();
  // @ts-ignore — RN's FormData accepts {uri, name, type}
  form.append('video', {
    uri: localUri,
    name: 'input.mp4',
    type: 'video/mp4',
  });
  if (opts.language) form.append('language', opts.language);
  if (opts.captionStartMs && opts.captionStartMs > 0) {
    form.append('captionStartMs', String(Math.floor(opts.captionStartMs)));
  }
  if (opts.captionEndMs && opts.captionEndMs > 0) {
    form.append('captionEndMs', String(Math.floor(opts.captionEndMs)));
  }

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
  const data = await res.json();
  return {
    language: data.language,
    segments: data.segments ?? [],
    words: data.words ?? [],
    captionStartMs: data.captionStartMs ?? 0,
    captionEndMs: data.captionEndMs ?? 0,
  };
};

/**
 * Ask the backend to burn the captions into the video losslessly. Returns
 * a URL to the rendered file on the backend (which the client then
 * downloads / saves to gallery).
 */
export const exportVideo = async (
  localUri: string,
  segments: CaptionSegment[],
  opts: {
    wordsPerCaption?: number;
    words?: WordTiming[];
    style?: CaptionStyle;
    autoEmoji?: boolean;
    trimStartMs?: number;
    trimEndMs?: number;
    cuts?: CutRange[];
  } = {}
): Promise<{ url: string }> => {
  const form = new FormData();
  // @ts-ignore
  form.append('video', {
    uri: localUri,
    name: 'input.mp4',
    type: 'video/mp4',
  });
  form.append('segments', JSON.stringify(segments));
  if (opts.wordsPerCaption && opts.wordsPerCaption > 0) {
    form.append('wordsPerCaption', String(opts.wordsPerCaption));
  }
  if (opts.words && opts.words.length > 0) {
    form.append('words', JSON.stringify(opts.words));
  }
  if (opts.style) {
    form.append('style', JSON.stringify(opts.style));
  }
  if (opts.autoEmoji) {
    form.append('autoEmoji', 'true');
  }
  if (opts.trimStartMs && opts.trimStartMs > 0) {
    form.append('trimStartMs', String(Math.floor(opts.trimStartMs)));
  }
  if (opts.trimEndMs && opts.trimEndMs > 0) {
    form.append('trimEndMs', String(Math.floor(opts.trimEndMs)));
  }
  if (opts.cuts && opts.cuts.length > 0) {
    // Backend expects only startMs/endMs; strip the local id field.
    form.append(
      'cuts',
      JSON.stringify(
        opts.cuts.map((c) => ({ startMs: c.startMs, endMs: c.endMs }))
      )
    );
  }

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
