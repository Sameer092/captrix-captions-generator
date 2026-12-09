import { collection, doc, setDoc } from 'firebase/firestore';
import { BACKEND_URL } from '@config/constant';
import { getIdToken } from '@store/Auth/api';
import { db } from '@library/firebase';

export async function saveProject(project) {
  try {
    await setDoc(doc(collection(db, 'projects'), project.id), project, { merge: true });
  } catch {}
}

const authHeaders = async () => {
  const token = await getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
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

  const res = await fetch(`${BACKEND_URL}/transcribe`, {
    method: 'POST',
    headers: { ...(await authHeaders()) },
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
  const res = await fetch(`${BACKEND_URL}/export`, {
    method: 'POST',
    headers,
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Export failed: ${res.status} ${text}`);
  }
  const data = await res.json();
  return { url: `${BACKEND_URL}${data.file}`, headers };
}
