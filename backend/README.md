# Captrix — Local Backend (Node.js + whisper.cpp)

A small Express server that runs entirely on your Mac. It accepts a video
upload from the mobile app, extracts audio with FFmpeg, transcribes it using
**whisper.cpp built with Apple Metal acceleration**, and (on export) burns
the styled captions back into the video.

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
| POST   | `/transcribe`  | Multipart `video`. Returns `{ language, segments[], words[] }` |
| POST   | `/export`      | Multipart `video` + `segments` JSON, optional `words`, `style`, trim and cuts. Burns captions, returns `{ file }` URL |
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
