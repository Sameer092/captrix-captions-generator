import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { buildApp, leftovers, UPLOADS, OUTPUTS, VIDEO, SEGMENTS } from './helpers.js';
import { loadConfig } from '../src/config/env.js';

const video = (req) => req.attach('video', VIDEO, { filename: 'clip.mp4', contentType: 'video/mp4' });
const as = (req, token) => req.set('Authorization', `Bearer ${token}`);

describe('startup configuration', () => {
  test('refuses to start with no auth configured', () => {
    assert.throws(() => loadConfig({}), /Auth is not configured/);
  });

  test('starts when a Firebase project id is set', () => {
    const config = loadConfig({ FIREBASE_PROJECT_ID: 'demo' });
    assert.equal(config.allowUnauthenticated, false);
  });

  test('starts without auth only when explicitly allowed', () => {
    assert.equal(loadConfig({ ALLOW_UNAUTHENTICATED: 'true' }).allowUnauthenticated, true);
  });

  test('a project id wins over the unauthenticated flag', () => {
    const config = loadConfig({ FIREBASE_PROJECT_ID: 'demo', ALLOW_UNAUTHENTICATED: 'true' });
    assert.equal(config.allowUnauthenticated, false);
  });
});

describe('health', () => {
  test('anonymous caller can read health and it leaks no paths', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(JSON.stringify(res.body).includes('/'), false);
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  test('unknown route returns JSON 404', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/nope');
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { error: 'not_found' });
  });
});

describe('POST /transcribe', () => {
  test('anonymous caller is refused', async () => {
    const { app, media } = buildApp();
    const res = await video(request(app).post('/transcribe'));
    assert.equal(res.status, 401);
    assert.equal(media.calls.runWhisper.length, 0);
  });

  test('caller with a bad token is refused without detail', async () => {
    const { app } = buildApp();
    const res = await video(as(request(app).post('/transcribe'), 'forged'));
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, { error: 'invalid_token' });
  });

  test('signed-in user gets a transcript and the upload is deleted', async () => {
    const { app } = buildApp();
    const res = await video(as(request(app).post('/transcribe'), 'token-a')).field(
      'captionStartMs',
      '1000',
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.language, 'en');
    assert.equal(res.body.words.length, 2);
    assert.equal(res.body.words[0].startMs, 1000);
    assert.equal(res.body.segments[0].text, 'hello world.');
    assert.deepEqual(leftovers(UPLOADS), []);
  });

  test('a language value that is not a language code is refused', async () => {
    const { app, media } = buildApp();
    const res = await video(as(request(app).post('/transcribe'), 'token-a')).field(
      'language',
      '--output-dir /etc',
    );
    assert.equal(res.status, 400);
    assert.equal(media.calls.runWhisper.length, 0);
    assert.deepEqual(leftovers(UPLOADS), []);
  });

  test('a non-video upload is refused without a stack trace', async () => {
    const { app } = buildApp();
    const res = await as(request(app).post('/transcribe'), 'token-a').attach('video', VIDEO, {
      filename: 'notes.txt',
      contentType: 'text/plain',
    });
    assert.equal(res.status, 415);
    assert.deepEqual(res.body, { error: 'unsupported_media' });
  });

  test('a missing file is refused', async () => {
    const { app } = buildApp();
    const res = await as(request(app).post('/transcribe'), 'token-a').field('language', 'en');
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: 'no_video' });
  });

  test('an upload over the size limit is refused', async () => {
    const { app } = buildApp({ MAX_UPLOAD_MB: '1' });
    const res = await as(request(app).post('/transcribe'), 'token-a').attach(
      'video',
      Buffer.alloc(2 * 1024 * 1024),
      { filename: 'big.mp4', contentType: 'video/mp4' },
    );
    assert.equal(res.status, 413);
    assert.deepEqual(leftovers(UPLOADS), []);
  });

  test('a media failure returns a generic error and cleans up', async () => {
    const { app, media } = buildApp();
    media.runWhisper = async () => {
      throw new Error('whisper exited with code 1\n/Users/secret/path/model.bin');
    };
    const res = await video(as(request(app).post('/transcribe'), 'token-a'));
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { error: 'transcribe_failed' });
    assert.deepEqual(leftovers(UPLOADS), []);
  });

  test('requests over the per-user rate limit are refused, other users are not', async () => {
    const { app } = buildApp({ RATE_LIMIT_PER_MINUTE: '2' });
    const first = await video(as(request(app).post('/transcribe'), 'token-a'));
    const second = await video(as(request(app).post('/transcribe'), 'token-a'));
    const third = await video(as(request(app).post('/transcribe'), 'token-a'));
    const other = await video(as(request(app).post('/transcribe'), 'token-b'));
    assert.deepEqual([first.status, second.status, third.status], [200, 200, 429]);
    assert.equal(other.status, 200);
  });
});

describe('POST /export', () => {
  const exportAs = (app, token) =>
    video(as(request(app).post('/export'), token)).field('segments', SEGMENTS);

  test('anonymous caller is refused', async () => {
    const { app, media } = buildApp();
    const res = await video(request(app).post('/export')).field('segments', SEGMENTS);
    assert.equal(res.status, 401);
    assert.equal(media.calls.burnSubtitles.length, 0);
  });

  test('signed-in user can export and download their own file', async () => {
    const { app } = buildApp();
    const res = await exportAs(app, 'token-a');
    assert.equal(res.status, 200);
    assert.match(res.body.file, /^\/files\/outputs\/captrix-[0-9a-f-]{36}\.mp4$/);
    const download = await as(request(app).get(res.body.file), 'token-a');
    assert.equal(download.status, 200);
    assert.equal(download.body.toString(), 'rendered');
    assert.deepEqual(leftovers(UPLOADS), []);
    app.locals.outputs.clear();
  });

  test('another user cannot download the file', async () => {
    const { app } = buildApp();
    const res = await exportAs(app, 'token-a');
    const download = await as(request(app).get(res.body.file), 'token-b');
    assert.equal(download.status, 404);
    app.locals.outputs.clear();
  });

  test('anonymous caller cannot download the file', async () => {
    const { app } = buildApp();
    const res = await exportAs(app, 'token-a');
    const download = await request(app).get(res.body.file);
    assert.equal(download.status, 401);
    app.locals.outputs.clear();
  });

  test('path traversal in the file name is refused', async () => {
    const { app } = buildApp();
    const res = await as(request(app).get('/files/outputs/..%2F..%2Fpackage.json'), 'token-a');
    assert.equal(res.status, 404);
  });

  test('output files are deleted when they expire', async () => {
    const { app } = buildApp();
    const res = await exportAs(app, 'token-a');
    assert.equal(leftovers(OUTPUTS).length, 1);
    app.locals.outputs.clear();
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.deepEqual(leftovers(OUTPUTS), []);
    const download = await as(request(app).get(res.body.file), 'token-a');
    assert.equal(download.status, 404);
  });

  test('segment text that is not a string is refused and the server keeps running', async () => {
    const { app } = buildApp();
    const bad = await video(as(request(app).post('/export'), 'token-a')).field(
      'segments',
      JSON.stringify([{ startMs: 0, endMs: 2000, text: 123 }]),
    );
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error, 'invalid_input');
    assert.deepEqual(leftovers(UPLOADS), []);
    const good = await exportAs(app, 'token-a');
    assert.equal(good.status, 200);
    app.locals.outputs.clear();
  });

  test('segments that are not JSON are refused', async () => {
    const { app } = buildApp();
    const res = await video(as(request(app).post('/export'), 'token-a')).field('segments', '{oops');
    assert.equal(res.status, 400);
  });

  test('missing segments are refused', async () => {
    const { app } = buildApp();
    const res = await video(as(request(app).post('/export'), 'token-a'));
    assert.equal(res.status, 400);
  });

  test('a font name that tries to inject subtitle lines is refused', async () => {
    const { app, media } = buildApp();
    const res = await exportAs(app, 'token-a').field(
      'style',
      JSON.stringify({ fontFamily: 'Arial,10\nDialogue: 0,0:00:00.00,9:00:00.00,Default,,0,0,0,,pwned' }),
    );
    assert.equal(res.status, 400);
    assert.equal(media.calls.burnSubtitles.length, 0);
  });

  test('override tags in caption text are neutralised in the subtitle file', async () => {
    const { app, media } = buildApp();
    const res = await video(as(request(app).post('/export'), 'token-a')).field(
      'segments',
      JSON.stringify([{ startMs: 0, endMs: 1000, text: '{\\fs200}big\nDialogue: injected' }]),
    );
    assert.equal(res.status, 200);
    const events = media.calls.burnSubtitles[0].ass.split('[Events]')[1];
    assert.equal(events.includes('{\\fs200}'), false);
    assert.equal(events.split('\n').filter((l) => l.startsWith('Dialogue:')).length, 1);
    app.locals.outputs.clear();
  });

  test('a valid style, trim and rolling captions are passed to the renderer', async () => {
    const { app, media } = buildApp();
    const res = await exportAs(app, 'token-a')
      .field('style', JSON.stringify({ preset: 'custom', fontFamily: 'Bebas Neue', highlightColor: '#FF3B7C' }))
      .field('wordsPerCaption', '2')
      .field('trimStartMs', '500')
      .field('trimEndMs', '2000');
    assert.equal(res.status, 200);
    const call = media.calls.burnSubtitles[0];
    assert.match(call.ass, /Style: Default,Bebas Neue,/);
    assert.equal(call.opts.trimStartMs, 500);
    assert.equal(call.opts.trimEndMs, 2000);
    app.locals.outputs.clear();
  });

  test('captions that fall outside the trim window are refused', async () => {
    const { app } = buildApp();
    const res = await exportAs(app, 'token-a').field('trimStartMs', '5000').field('trimEndMs', '6000');
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { error: 'empty_after_trim' });
  });

  test('a render failure returns a generic error and cleans up', async () => {
    const { app, media } = buildApp();
    media.burnSubtitles = async () => {
      throw new Error('ffmpeg exited with code 1\n/Users/secret/path');
    };
    const res = await exportAs(app, 'token-a');
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { error: 'export_failed' });
    assert.deepEqual(leftovers(UPLOADS), []);
  });
});

describe('explicit unauthenticated mode', () => {
  test('callers without a token are served as the local user', async () => {
    const { app } = buildApp({ FIREBASE_PROJECT_ID: '', ALLOW_UNAUTHENTICATED: 'true' });
    const res = await video(request(app).post('/export')).field('segments', SEGMENTS);
    assert.equal(res.status, 200);
    const download = await request(app).get(res.body.file);
    assert.equal(download.status, 200);
    app.locals.outputs.clear();
  });
});
