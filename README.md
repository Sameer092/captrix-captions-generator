# 🎬 Captrix

![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.76.9-61DAFB?logo=react&logoColor=black)
![Redux](https://img.shields.io/badge/Redux-4.x-764ABC?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)

> Local-first auto-caption mobile app. Record or upload a video and get captions generated
> **on your own Mac** via whisper.cpp (Apple Metal) — then edit, style, preview and export.
> No paid speech-to-text APIs, and the video never leaves your network.

---

## 📖 Overview

Captrix is a two-part project: an **Expo mobile app** (`mobile/`) and a **local Node backend** (`backend/`) that runs whisper.cpp and FFmpeg on your machine. The app uses Firebase for sign-in and project metadata (Firestore), and sends the video to the local backend for the heavy work: speech-to-text and burning the styled captions into the video.

```
┌────────────┐    multipart upload    ┌──────────────────────┐
│  Mobile    │ ─────────────────────► │  Local Node backend  │
│  (Expo)    │  ◄ { segments, words } │  ffmpeg → whisper.cpp│
│  Firebase  │  ◄── rendered .mp4 ─── │  (Metal) + ASS burn  │
└────────────┘                        └──────────────────────┘
```

---

## ✨ Features

- Email and Google sign-in (Firebase Auth)
- Record video in-app or pick one from the gallery
- Caption generation with local whisper.cpp, including word-level timestamps
- Optional caption range, so only part of the video is transcribed
- Hindi / Hinglish support: Devanagari output can be transliterated to Latin script
- Per-segment caption text editing
- Caption styling: 11 presets, 9 animations, 20 fonts, plus optional auto-emoji
- Rolling captions (a chosen number of words per window)
- Real-time preview with captions overlaid on the video
- Export with captions burned in by FFmpeg (hardware-accelerated on Apple Silicon)
- Save to gallery and share through the system share sheet

---

## 🧱 Tech Stack

| Category | Technology |
|---|---|
| Framework | React Native 0.76.9 + Expo SDK 52 |
| Language | JavaScript (mobile files use `.tsx`/`.ts`, type-checking is not enforced) |
| State | Redux + Redux Thunk + Redux Persist + Immutable.js |
| Navigation | React Navigation 6 (Native Stack) |
| Forms | Formik + Yup |
| Auth / Cloud | Firebase Auth + Firestore, Google sign-in via Expo Auth Session |
| Media | Expo Camera, Expo AV, Expo Image Picker, Expo Media Library, Expo Sharing |
| Backend | Node.js + Express + Multer, whisper.cpp, FFmpeg (libass subtitles), Firebase Admin |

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
│       └── routes/          Auth (Onboarding, Login, SignUp) · Main (Home, Record, Upload,
│                            CaptionRange, Processing, Editor, Style, Preview, Export, Profile)
└── backend/                 Node.js + Express
    ├── scripts/             setup-whisper.sh, setup-fonts.sh
    └── src/
        ├── controllers/     transcribe, export, health
        ├── services/        whisper, ffmpeg, in-memory job queue
        ├── middleware/      Firebase token check, upload
        └── utils/           ASS subtitle builder, rolling windows, trim/cuts, emojis, transliteration
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- A Mac with Xcode (iOS Simulator) or the Expo Go app on a device
- FFmpeg and build tools (the setup script builds whisper.cpp)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
bash scripts/setup-whisper.sh   # builds whisper.cpp + downloads a model
bash scripts/setup-fonts.sh     # copies caption fonts for libass (run after mobile npm install)
npm run dev                     # http://0.0.0.0:4000
```

### 2. Mobile (in a second terminal)
```bash
cd mobile
npm install
cp .env.example .env            # Firebase, Google OAuth, backend URL
npx expo start
```
Open the QR code in Expo Go, or press `i` for the iOS simulator.

---

## ⚙️ Environment Variables

- **Mobile** — `mobile/.env` holds the Firebase web config, the Google OAuth client IDs and `EXPO_PUBLIC_BACKEND_URL`. Use your Mac's LAN IP when testing on a physical device:
  ```bash
  ipconfig getifaddr en0   # e.g. 192.168.1.42 → http://192.168.1.42:4000
  ```
- **Backend** — `backend/.env` sets the whisper model, language hint, transliteration and the FFmpeg encoder. To verify Firebase ID tokens, set `FIREBASE_SERVICE_ACCOUNT` to the absolute path of your service-account JSON. If it is omitted, the backend skips verification (fine for local development).

---

## 🗄 Firebase Setup

1. Create a project at the [Firebase Console](https://console.firebase.google.com).
2. **Authentication** → enable **Email/Password** and **Google**.
3. **Firestore Database** → create it with owner-scoped rules on `projects/{projectId}`.
4. Copy your web app config into `mobile/.env`.
5. Create OAuth 2.0 client IDs (Web, iOS, Android, Expo Go) in Google Cloud Console.

---

## 📦 Deployment

```bash
npm install -g eas-cli
eas login
eas build --platform ios       # or: --platform android
```
The backend is meant to run locally on the user's Mac, but it can be containerized for a shared host.

---

## 📄 License

MIT — for portfolio/demo use.
