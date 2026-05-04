# Captrix — Local Backend (Node.js + whisper.cpp)

A small Express server that runs entirely on your Mac. It accepts a video
upload from the mobile app, extracts audio with FFmpeg, transcribes it using
**whisper.cpp built with Apple Metal acceleration**, and (on export) burns
the captions back into the video losslessly.

No external paid APIs are used.

## Prerequisites

- **macOS on Apple Silicon** (M1/M2/M3) recommended
- **Node.js 18.17+** (`brew install node`)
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
cp .env.example .env

# Build whisper.cpp with Metal acceleration and download the base model.
# Takes a few minutes the first time.
bash scripts/setup-whisper.sh

npm run dev
```

The server listens on `http://0.0.0.0:4000`.

Verify it's healthy:

```bash
curl http://localhost:4000/health | jq
```

You should see `whisper.binExists: true` and `whisper.modelExists: true`.

## Endpoints

| Method | Path           | Description |
| ------ | -------------- | ----------- |
| GET    | `/health`      | Health + whisper config check |
| POST   | `/transcribe`  | Multipart `video`. Returns `{ language, segments[] }` |
| POST   | `/export`      | Multipart `video` + `segments` JSON. Burns captions, returns `{ file }` URL |
| GET    | `/files/outputs/*.mp4` | Serves rendered videos |

All write endpoints accept (and verify if `FIREBASE_SERVICE_ACCOUNT` is set)
a Firebase ID token via `Authorization: Bearer ...`.

## Switching whisper models

Edit `WHISPER_MODEL` in `.env` after downloading another model:

```bash
cd whisper.cpp
# faster, less accurate:
bash ./models/download-ggml-model.sh tiny.en
# higher accuracy, slower (recommended on M1 Pro/Max):
bash ./models/download-ggml-model.sh medium
```

## How lossless export works

On export, we re-encode the video stream once (subtitle burn-in needs a
filter graph), but we do it with x264 at `-crf 16 -preset slow` which is
visually indistinguishable from the source. The audio stream is copied
through with `-c:a copy`, so it is bit-for-bit identical. Original
resolution and frame rate are preserved automatically.
