# 🎬 Captrix

![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.76.9-61DAFB?logo=react&logoColor=black)
![Redux](https://img.shields.io/badge/Redux-4.x-764ABC?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)

> Local-first auto-caption mobile app. Record or upload a video and get captions generated
> **on your own Mac** via whisper.cpp (Apple Metal) — then edit, style, preview and export.
> No paid speech-to-text APIs. The video stays on your network; only the caption text is synced to your Firebase project.

---

## 📱 Screens

<p align="center">
  <img src="docs/screens/onboarding.png" width="24%" alt="Onboarding" />
  <img src="docs/screens/login.png" width="24%" alt="Login" />
  <img src="docs/screens/signup.png" width="24%" alt="Sign up" />
  <img src="docs/screens/home.png" width="24%" alt="Home" />
</p>
<p align="center">
  <img src="docs/screens/record.png" width="24%" alt="Record" />
  <img src="docs/screens/caption-window.png" width="24%" alt="Caption window" />
  <img src="docs/screens/processing.png" width="24%" alt="Generating captions" />
  <img src="docs/screens/editor.png" width="24%" alt="Caption editor" />
</p>
<p align="center">
  <img src="docs/screens/preview.png" width="24%" alt="Preview with trim and cuts" />
  <img src="docs/screens/style.png" width="24%" alt="Caption style" />
  <img src="docs/screens/export.png" width="24%" alt="Export" />
  <img src="docs/screens/profile.png" width="24%" alt="Profile" />
</p>

*Onboarding, login, sign up, home · record, caption window, generating captions, caption editor · preview with trim and cuts, caption style, export, profile.*

These are previews rebuilt from the app's code and filled with demo data, not captures from a real device.

---

## 📖 Overview

Captrix is a two-part project: an **Expo mobile app** (`mobile/`) and a **local Node backend** (`backend/`) that runs whisper.cpp and FFmpeg on your machine. The app uses Firebase for sign-in and for a backup of each project's captions (Firestore). It sends the video to the local backend for the heavy work: speech-to-text and burning the styled captions into the video. The backend checks the Firebase ID token on every request.

```
┌────────────┐    multipart upload    ┌──────────────────────┐
│  Mobile    │ ─────────────────────► │  Local Node backend  │
│  (Expo)    │  ◄ { segments, words } │  ffmpeg → whisper.cpp│
│  Firebase  │  ◄── rendered .mp4 ─── │  (Metal) + ASS burn  │
└────────────┘                        └──────────────────────┘
```

---

## ✨ Features

- Email and Google sign-in (Firebase Auth), password reset, in-app account deletion
- Record video in-app or pick one from the gallery
- Caption generation with local whisper.cpp, including word-level timestamps
- Optional caption range, so only part of the video is transcribed
- Hindi / Hinglish support: Devanagari output can be transliterated to Latin script
- Per-segment caption text and position editing
- Caption styling: 11 presets, 9 animations, 20 fonts, plus optional auto-emoji
- Rolling captions (a chosen number of words per window)
- Trim and cut sections out of the video
- Real-time preview with captions overlaid on the video
- Export with captions burned in by FFmpeg (hardware-accelerated on Apple Silicon)
- Save to gallery and share through the system share sheet
- The current project survives an app restart ("Continue last project")

---

## 🧱 Tech Stack

| Category | Technology |
|---|---|
| Framework | React Native 0.76.9 + Expo SDK 52 |
| Language | JavaScript (mobile files use `.tsx`/`.ts`, but there are no types and no type-checking) |
| State | Redux + Redux Thunk + Redux Persist + Immutable.js |
| Navigation | React Navigation 6 (Native Stack) |
| Forms | Formik + Yup |
| Auth / Cloud | Firebase Auth + Firestore, Google sign-in via Expo Auth Session |
| Media | Expo Camera, Expo AV, Expo Image Picker, Expo Media Library, Expo Sharing |
| Backend | Node.js 20 + Express 4, Multer 2, zod, jose, helmet, express-rate-limit |
| Speech / Video | whisper.cpp, FFmpeg (libass subtitles) |
| Quality | ESLint, Node test runner + supertest (backend), Jest (mobile), GitHub Actions |

---

## 🗂 Project Structure

```
Captrix/
├── mobile/                  React Native (Expo) app
│   └── src/
│       ├── config/          constants, caption presets
│       ├── library/         firebase, google auth
│       ├── components/      CaptionOverlay, VideoWithCaptions, RangeSlider, common/
│       ├── store/           Redux: Auth · Project · Style · Common · Loader
│       ├── stacks/          AuthStack, MainStack
│       ├── routes/          Auth (Onboarding, Login, SignUp) · Main (Home, Record, Upload,
│       │                    CaptionRange, Processing, Editor, Style, Preview, Export, Profile)
│       └── __tests__/       reducer and caption-logic tests
├── backend/                 Node.js + Express
│   ├── scripts/             setup-whisper.sh, setup-fonts.sh
│   ├── test/                API tests (two users + anonymous) and unit tests
│   └── src/
│       ├── app.js           builds the Express app from config
│       ├── server.js        loads config and listens
│       ├── config/          env validation, paths
│       ├── controllers/     transcribe, export, files, health
│       ├── middleware/      auth, upload, rate limit, error handler
│       ├── validators/      zod schemas for request input
│       ├── services/        whisper, ffmpeg, job queue, output registry
│       └── utils/           ASS subtitle builder, rolling windows, trim/cuts, emojis, transliteration
├── firebase/firestore.rules Firestore security rules
├── docs/                    draft privacy policy and terms
└── .github/workflows/ci.yml lint + tests + bundle build
```

---

## 🚀 Getting Started

### Prerequisites
- macOS (Apple Silicon recommended), Node.js 20+
- `brew install ffmpeg cmake` and the Xcode Command Line Tools
- Xcode (iOS Simulator) or the Expo Go app (SDK 52) on a device
- A Firebase project (see "Firebase Setup")

### 1. Mobile packages (needed first: the backend copies fonts from them)
```bash
cd mobile
npm install
cp .env.example .env            # fill in Firebase, Google OAuth, backend URL
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env            # set FIREBASE_PROJECT_ID
SETUP_MODEL=medium bash scripts/setup-whisper.sh   # builds whisper.cpp, downloads the model
bash scripts/setup-fonts.sh     # copies caption fonts for libass
npm run dev                     # http://0.0.0.0:4000
```
`.env.example` points `WHISPER_MODEL` at `ggml-medium.bin`, so the model is downloaded with `SETUP_MODEL=medium`. Without that variable the script downloads `base.en`; then set `WHISPER_MODEL=./whisper.cpp/models/ggml-base.en.bin`.

Check it: `curl http://localhost:4000/health` should show `binExists: true` and `modelExists: true`.

### 3. Run the app (second terminal)
```bash
cd mobile
npx expo start
```
Press `i` for the iOS simulator, or scan the QR code with Expo Go.

---

## ⚙️ Environment Variables

**Mobile — `mobile/.env`**

| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_FIREBASE_*` | Firebase web config (public by design) |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `_ANDROID_`, `_WEB_` | Google OAuth client IDs |
| `EXPO_PUBLIC_BACKEND_URL` | Backend address. On a real device use your Mac's LAN IP: `ipconfig getifaddr en0` → `http://192.168.1.42:4000` |

**Backend — `backend/.env`**

| Variable | Default | Purpose |
|---|---|---|
| `FIREBASE_PROJECT_ID` | — | Project whose ID tokens are accepted. Required unless the next one is set |
| `ALLOW_UNAUTHENTICATED` | empty | `true` runs with no sign-in check. Only for a network you trust |
| `WHISPER_BIN`, `WHISPER_MODEL` | see `.env.example` | whisper.cpp binary and model |
| `WHISPER_LANGUAGE`, `WHISPER_PROMPT`, `TRANSLITERATE`, `WHISPER_THREADS` | see `.env.example` | Transcription tuning |
| `FFMPEG_BIN`, `FFMPEG_ENCODER`, `VT_QUALITY` | PATH, `h264_videotoolbox`, 60 | Export encoder |
| `MAX_UPLOAD_MB` | 500 | Largest accepted video |
| `RATE_LIMIT_PER_MINUTE` | 10 | Jobs per user per minute |
| `MAX_QUEUED_JOBS` | 10 | Waiting jobs before the server answers 503 |
| `OUTPUT_TTL_MINUTES` | 60 | How long a rendered video is kept |
| `CORS_ORIGINS` | empty | Browser origins allowed to call the API |

---

## 🗄 Firebase Setup

1. Create a project at the [Firebase Console](https://console.firebase.google.com) and add a Web app. Copy its config into `mobile/.env`.
2. **Authentication** → enable **Email/Password** and **Google**.
3. **Firestore Database** → create it, then open **Rules**, paste the contents of [`firebase/firestore.rules`](firebase/firestore.rules) and publish.
4. Create OAuth 2.0 client IDs (Web, iOS, Android) in Google Cloud Console and add them to `mobile/.env`.
5. Put the project id in `backend/.env` as `FIREBASE_PROJECT_ID`.

---

## 📜 Scripts

| Where | Command | What it does |
|---|---|---|
| `backend/` | `npm run dev` / `npm start` | Start the server (with / without file watching) |
| `backend/` | `npm run lint` | ESLint |
| `backend/` | `npm test` | 63 tests; whisper and ffmpeg are stubbed |
| `mobile/` | `npm start`, `npm run ios`, `npm run android` | Expo dev server |
| `mobile/` | `npm run lint` | ESLint |
| `mobile/` | `npm test` | 15 Jest tests |

---

## 🔒 How Security Is Enforced

- **Sign-in on every job.** The app sends its Firebase ID token; the backend verifies the signature, issuer and audience against Google's public keys. The server will not start with auth unconfigured unless `ALLOW_UNAUTHENTICATED=true` is set on purpose.
- **Exports belong to their owner.** Rendered files get random names and are served only to the user who created them. Another user gets 404.
- **Files do not pile up.** The uploaded video is deleted when the request ends; the rendered video is deleted after `OUTPUT_TTL_MINUTES`.
- **Input is validated.** Every field is checked with a zod schema. Caption text is escaped and font names are limited to a safe character set, so a request cannot inject lines into the subtitle file. whisper and ffmpeg are started without a shell.
- **Limits.** Upload size cap, per-user rate limit, bounded job queues.
- **Errors do not leak.** Responses carry an error code only; details stay in the server log.
- **Firestore.** A project document can be read or changed only by its `ownerUid`.
- **No secrets in the app.** The mobile bundle holds only the Firebase web config and OAuth client IDs, which are public identifiers.

---

## ⚠️ Known Gaps

- **Not tested on a device after the hardening work.** The flows were bundled and the first screen was viewed in a simulator; sign-in, recording, export, password reset and account deletion still need a manual pass.
- **No cloud project list.** Captions are backed up to Firestore but the app only reopens the last project stored on the device.
- **No type-checking.** The mobile code is untyped JavaScript in `.tsx` files (`noCheck: true`). ESLint covers undefined names.
- **Plain HTTP to the backend.** Fine on a home network; a store build would need HTTPS (iOS blocks plain HTTP by default in production).
- **Single server only.** The job queue and the owner record for exports live in memory and are lost on restart.
- **Old files.** Videos already in `backend/uploads` and `backend/outputs` from before the cleanup logic are not removed automatically.
- **Cuts without a trim range.** If cuts are sent with no trim end, captions shift but the video is not cut. The app always sets a trim end from the Preview screen, so it does not hit this.
- **Store requirements not done:** privacy policy and terms are drafts in `docs/` and are not linked from the app; no app icon or splash image; Android asks for legacy storage permissions.
- **Framework version.** Expo SDK 52 / React Native 0.76 are several releases behind. `npm audit` in `mobile/` reports advisories that need that upgrade.
- **A Firebase web API key is in the git history** (`mobile/app.json`, early commits). This key type is a public identifier, but it should be restricted in Google Cloud Console.

---

## 📄 License

MIT — for portfolio/demo use.
