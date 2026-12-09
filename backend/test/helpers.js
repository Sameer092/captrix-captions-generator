import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'captrix-test-'));
process.env.CAPTRIX_UPLOADS_DIR = path.join(tmp, 'uploads');
process.env.CAPTRIX_OUTPUTS_DIR = path.join(tmp, 'outputs');

const { createApp } = await import('../src/app.js');
const { loadConfig } = await import('../src/config/env.js');

export const UPLOADS = process.env.CAPTRIX_UPLOADS_DIR;
export const OUTPUTS = process.env.CAPTRIX_OUTPUTS_DIR;
export const VIDEO = Buffer.from('not a real video, the media layer is stubbed');

const USERS = { 'token-a': { uid: 'user-a' }, 'token-b': { uid: 'user-b' } };

export const verifyToken = async (token) => {
  if (!USERS[token]) throw new Error('bad token');
  return USERS[token];
};

export const createMedia = () => {
  const calls = { extractWav: [], runWhisper: [], burnSubtitles: [] };
  return {
    calls,
    extractWav: async (videoPath, outDir, opts) => {
      calls.extractWav.push({ videoPath, opts });
      return path.join(outDir, 'audio.wav');
    },
    runWhisper: async (wav, opts) => {
      calls.runWhisper.push({ wav, opts });
      return {
        language: 'en',
        segments: [
          { id: 'seg_0', startMs: 0, endMs: 400, text: 'hello' },
          { id: 'seg_1', startMs: 400, endMs: 900, text: 'world.' },
        ],
      };
    },
    burnSubtitles: async (videoPath, assPath, outDir, opts) => {
      calls.burnSubtitles.push({ videoPath, ass: fs.readFileSync(assPath, 'utf8'), opts });
      const out = path.join(outDir, `captrix-${crypto.randomUUID()}.mp4`);
      fs.writeFileSync(out, 'rendered');
      return out;
    },
  };
};

export const buildApp = (env = {}, overrides = {}) => {
  const media = overrides.media ?? createMedia();
  const config = loadConfig({ FIREBASE_PROJECT_ID: 'demo-project', ...env });
  const app = createApp(config, { verifyToken, media, ...overrides });
  return { app, media, config };
};

export const leftovers = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []);

export const SEGMENTS = JSON.stringify([
  { id: 'seg_0', startMs: 0, endMs: 1000, text: 'hello world' },
  { id: 'seg_1', startMs: 1000, endMs: 2000, text: 'second line' },
]);
