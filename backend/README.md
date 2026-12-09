# Captrix — Local Backend (Node.js + whisper.cpp)

A small Express server that runs entirely on your Mac. It accepts a video
upload from the mobile app, extracts audio with FFmpeg, transcribes it using
**whisper.cpp built with Apple Metal acceleration**, and (on export) burns
the styled captions back into the video.

No external paid APIs are used.

## Prerequisites

- **macOS on Apple Silicon** (M1/M2/M3) recommended
- **Node.js 20+** (`brew install node`)
- **FFmpeg** (`brew install ffmpeg`)
- **CMake + Xcode Command Line Tools** for building whisper.cpp:
  ```bash
  xcode-select --install
  brew install cmake
  ```

## Setup

```bash
cd Captrix/backend
npm install
cp .env.example .env          # then set FIREBASE_PROJECT_ID

# Build whisper.cpp with Metal acceleration and download the model that
# .env.example points at. Takes a few minutes the first time.
SETUP_MODEL=medium bash scripts/setup-whisper.sh

npm run dev
```

The server listens on `http://0.0.0.0:4000`.

Verify it's healthy:

```bash
curl http://localhost:4000/health | jq
```

You should see `whisper.binExists: true` and `whisper.modelExists: true`.
If the model is missing, check that `WHISPER_MODEL` in `.env` names the file you downloaded.

## Endpoints

| Method | Path | Auth | Description |
| ------ | ---- | ---- | ----------- |
| GET  | `/health` | none | Whisper binary/model present, queue sizes |
| POST | `/transcribe` | ID token | Multipart `video`, optional `language`, `captionStartMs`, `captionEndMs`. Returns `{ language, segments[], words[] }` |
| POST | `/export` | ID token | Multipart `video` + `segments` JSON, optional `words`, `style`, `cuts`, `wordsPerCaption`, `trimStartMs`, `trimEndMs`, `autoEmoji`. Returns `{ file }` |
| GET  | `/files/outputs/:name` | ID token, owner only | Downloads a rendered video |

Send the Firebase ID token as `Authorization: Bearer <token>`. Errors are JSON:
`{ "error": "<code>" }` with one of `missing_token`, `invalid_token`,
`no_video`, `unsupported_media`, `limit_file_size`, `invalid_input`,
`empty_after_trim`, `rate_limited`, `server_busy`, `transcribe_failed`,
`export_failed`, `not_found`, `internal_error`.

## Auth

Set `FIREBASE_PROJECT_ID` in `.env`. The server verifies each ID token against
Google's public keys; no service-account key is needed. The server refuses to
start when no project id is set, unless `ALLOW_UNAUTHENTICATED=true`.

## Tests

```bash
npm run lint
npm test
```

The tests start the real Express app with whisper and ffmpeg replaced by stubs,
and call it as two different users and as an anonymous caller.

## Switching whisper models

Edit `WHISPER_MODEL` in `.env` after downloading another model:

```bash
cd whisper.cpp
# faster, less accurate:
bash ./models/download-ggml-model.sh tiny.en
# higher accuracy, slower (recommended on M1 Pro/Max):
bash ./models/download-ggml-model.sh medium
```

## How export works

On export the video stream is re-encoded once, because burning subtitles in
needs a filter graph. The default encoder is `h264_videotoolbox` (GPU
accelerated on Apple Silicon) at `VT_QUALITY=60`. Set `FFMPEG_ENCODER=libx264`
to use x264 at `-crf 16 -preset slow` instead. The audio stream is copied
through with `-c:a copy`; when cuts are applied it is re-encoded to AAC so
the segments can be joined. Original resolution and frame rate are kept.

Captions are rendered from an ASS subtitle file, so the style, font and
animation chosen in the app carry over. Run `bash scripts/setup-fonts.sh`
once so libass can find the same fonts the app uses.
