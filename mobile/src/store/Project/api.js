import { collection, doc, setDoc } from 'firebase/firestore';
import { showMessage } from 'react-native-flash-message';
import { BACKEND_URL } from '@config/constant';
import { getIdToken } from '@store/Auth/api';
import { db } from '@library/firebase';

const ERROR_MESSAGES = {
  missing_token: 'Please sign in again.',
  invalid_token: 'Your session has expired. Please sign in again.',
  rate_limited: 'Too many requests. Wait a minute and try again.',
  server_busy: 'The server is busy. Try again in a moment.',
  unsupported_media: 'This file type is not supported. Pick an MP4 or MOV video.',
  limit_file_size: 'This video is too large for the server.',
  no_video: 'The video did not reach the server. Try again.',
  invalid_input: 'The server rejected the caption data.',
  empty_after_trim: 'There are no captions inside the trimmed part of the video.',
  transcribe_failed: 'The server could not transcribe this video. Check the backend log.',
  export_failed: 'The server could not render this video. Check the backend log.',
};

const stripUndefined = (value) => JSON.parse(JSON.stringify(value));

export async function saveProject(project) {
  try {
    await setDoc(doc(collection(db, 'projects'), project.id), stripUndefined(project), {
      merge: true,
    });
    return true;
  } catch (e) {
    console.warn('[captrix] project sync failed:', e.code || e.message);
    return false;
  }
}

export const warnIfNotSynced = (synced) => {
  if (synced) return;
  showMessage({
    message: 'Project not backed up',
    description: 'Your captions are still on this device. Cloud sync failed.',
    type: 'warning',
  });
};

const authHeaders = async () => {
  const token = await getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const post = async (path, headers, body, label) => {
  let res;
  try {
    res = await fetch(`${BACKEND_URL}${path}`, { method: 'POST', headers, body });
  } catch {
    throw new Error(`Could not reach the backend at ${BACKEND_URL}.`);
  }
  if (res.ok) return res.json();
  let code = '';
  try {
    code = (await res.json()).error || '';
  } catch {
    code = '';
  }
  throw new Error(ERROR_MESSAGES[code] || `${label} failed (${res.status}).`);
};

export async function ping() {
  try {
    const res = await fetch(`${BACKEND_URL}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function transcribeVideo(localUri, opts = {}) {
  const form = new FormData();
  form.append('video', { uri: localUri, name: 'input.mp4', type: 'video/mp4' });
  if (opts.language) form.append('language', opts.language);
  if (opts.captionStartMs > 0) {
    form.append('captionStartMs', String(Math.floor(opts.captionStartMs)));
  }
  if (opts.captionEndMs > 0) {
    form.append('captionEndMs', String(Math.floor(opts.captionEndMs)));
  }

  const data = await post('/transcribe', await authHeaders(), form, 'Transcribe');
  return {
    language: data.language,
    segments: data.segments ?? [],
    words: data.words ?? [],
    captionStartMs: data.captionStartMs ?? 0,
    captionEndMs: data.captionEndMs ?? 0,
  };
}

export async function exportVideo(localUri, segments, opts = {}) {
  const form = new FormData();
  form.append('video', { uri: localUri, name: 'input.mp4', type: 'video/mp4' });
  form.append('segments', JSON.stringify(segments));
  if (opts.wordsPerCaption > 0) {
    form.append('wordsPerCaption', String(opts.wordsPerCaption));
  }
  if (opts.words && opts.words.length > 0) {
    form.append('words', JSON.stringify(opts.words));
  }
  if (opts.style) form.append('style', JSON.stringify(opts.style));
  if (opts.autoEmoji) form.append('autoEmoji', 'true');
  if (opts.trimStartMs > 0) form.append('trimStartMs', String(Math.floor(opts.trimStartMs)));
  if (opts.trimEndMs > 0) form.append('trimEndMs', String(Math.floor(opts.trimEndMs)));
  if (opts.cuts && opts.cuts.length > 0) {
    form.append(
      'cuts',
      JSON.stringify(opts.cuts.map((c) => ({ startMs: c.startMs, endMs: c.endMs }))),
    );
  }

  const headers = await authHeaders();
  const data = await post('/export', headers, form, 'Export');
  return { url: `${BACKEND_URL}${data.file}`, headers };
}
