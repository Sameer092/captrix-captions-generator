# 🎬 Captrix

![Expo](https://img.shields.io/badge/Expo-SDK%2052-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.76.9-61DAFB?logo=react&logoColor=black)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)

> Local-first auto-caption mobile app. Record or upload a video and get accurate
> captions generated **on your own Mac** via whisper.cpp (Apple Metal) — then edit,
> preview, and export with no quality loss. Nothing leaves your machine unless you choose to back it up.

---

## 📖 Overview

Captrix is a two-part project: an **Expo mobile app** (`mobile/`) and a **local Node backend** (`backend/`) that runs whisper.cpp + FFmpeg on your machine. The app talks directly to Firebase for auth, project metadata (Firestore), and optional cloud video backup (Storage), and to the local backend for the heavy lifting — speech-to-text and FFmpeg caption burn-in.

```
┌────────────┐    multipart upload    ┌──────────────────────┐
│  Mobile    │ ─────────────────────► │  Local Node backend  │
│  (Expo)    │  ◄── { segments } ──── │  ffmpeg → whisper.cpp│
│  Firebase  │  ◄── rendered .mp4 ─── │  (Metal on M1) + burn│
└────────────┘                        └──────────────────────┘
```

---

## ✨ Features

- Email + Google sign-in (Firebase Auth)
- Record video in-app or pick from gallery
- Caption generation via local whisper.cpp (no paid APIs, M-series optimized)
- Per-segment caption text editing
- Real-time preview with captions overlaid
- Lossless export (audio stream copied; near-lossless video re-encode to burn captions in)
- Save to gallery + share via the system share sheet

---

## 🧱 Tech Stack

| Category | Technology |
|---|---|
| Framework | React Native 0.76.9 + Expo SDK 52 |
| Language | TypeScript 5.x |
| Navigation | React Navigation 6 (Native Stack) |
| State | Zustand 4 |
| Auth / Cloud | Firebase (Auth, Firestore, Storage) |
| Media | Expo Camera, Expo AV, Expo Image Picker, Expo Media Library |
| Backend | Node.js + Express + whisper.cpp + FFmpeg (local) |

---

## 🗂 Project Structure

```
Captrix/
├── mobile/    React Native (Expo, TypeScript) app
└── backend/   Node.js + Express + whisper.cpp + ffmpeg
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- A Mac with Xcode (iOS Simulator) or the Expo Go app on a device
- FFmpeg + build tools (the setup script builds whisper.cpp)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
bash scripts/setup-whisper.sh   # builds whisper.cpp + downloads model
npm run dev                     # http://0.0.0.0:4000
```

### 2. Mobile (in a second terminal)
```bash
cd mobile
npm install
npx expo start
```
Open the QR code in Expo Go, or press `i` for the iOS simulator.

---

## ⚙️ Environment Variables

- **Mobile** — edit `mobile/app.json` → `expo.extra.*` with your Firebase web config and Google OAuth client IDs (`googleExpoClientId` / `googleIosClientId` / `googleAndroidClientId`). Set `backendUrl` to your Mac's LAN IP when testing on a physical device:
  ```bash
  ipconfig getifaddr en0   # e.g. 192.168.1.42 → http://192.168.1.42:4000
  ```
- **Backend** — to verify Firebase ID tokens server-side, set `FIREBASE_SERVICE_ACCOUNT` in `backend/.env` to the absolute path of your service-account JSON. If omitted, the backend runs in trust-all dev mode (fine for local development).

---

## 🗄 Firebase Setup

1. Create a project at the [Firebase Console](https://console.firebase.google.com).
2. **Authentication** → enable **Email/Password** and **Google**.
3. **Firestore Database** → create with owner-scoped rules on `projects/{projectId}`.
4. **Storage** → enable with `videos/{uid}/**` user-scoped rules.
5. Copy your web app config into `mobile/app.json` under `expo.extra.firebase*`.
6. Create OAuth 2.0 client IDs (Web + iOS + Android + Expo Go) in Google Cloud Console.

---

## 📦 Deployment

```bash
npm install -g eas-cli
eas login
eas build --platform ios       # or: --platform android
```
The backend is intended to run locally on the user's Mac, but can be containerized for a shared host if needed.

---

## 📄 License

MIT — for portfolio/demo use.
