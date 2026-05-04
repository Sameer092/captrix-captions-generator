# Captrix

Local-first auto-caption mobile app. Record or upload a video, get accurate
captions generated **on your own Mac** via whisper.cpp (Apple Metal), edit
them, preview, and export with no quality loss.

This is the MVP scope:

- Email + Google sign-in (Firebase Auth)
- Record video in-app or pick from gallery
- Caption generation via local whisper.cpp (no paid APIs, M1-optimized)
- Simple caption text editing (per-segment)
- Preview with captions overlaid in real time
- Lossless export (audio stream copied; video re-encoded near-lossless to
  burn captions in)
- Save to gallery + share via the system share sheet

```
Captrix/
├── mobile/    React Native (Expo, TypeScript) app
└── backend/   Node.js + Express + whisper.cpp + ffmpeg
```

## Architecture

```
┌────────────┐    multipart upload    ┌──────────────────────┐
│  Mobile    │ ─────────────────────► │  Local Node backend  │
│  (Expo)    │                        │                      │
│            │  ◄── { segments } ──── │  ffmpeg → whisper.cpp│
│            │                        │  (Metal on M1)       │
│  Firebase  │                        │                      │
│  (Auth +   │                        │  ffmpeg burn-in →    │
│   Storage +│  ◄── rendered .mp4 ─── │  lossless export     │
│   Firestore)                        └──────────────────────┘
└────────────┘
```

The mobile app talks directly to **Firebase** for auth, project metadata
(Firestore), and optional cloud video backup (Storage). It talks to the
**local backend** for the heavy lifting: speech-to-text and FFmpeg
caption burn-in. Nothing about your videos leaves your machine unless
you choose to back them up to Storage.

## Quick start (TL;DR)

```bash
# 1) Backend
cd backend
npm install
cp .env.example .env
bash scripts/setup-whisper.sh   # builds whisper.cpp + downloads model
npm run dev                     # http://0.0.0.0:4000

# 2) Mobile (in a second terminal)
cd ../mobile
npm install
# edit app.json -> expo.extra.* with your Firebase + Google client IDs
# and set backendUrl to your Mac's LAN IP if testing on a real device
npx expo start
```

Open the QR code in Expo Go, or press `i` for the iOS simulator.

## Configure Firebase

1. Create a project at https://console.firebase.google.com.
2. **Authentication** → Sign-in method → enable **Email/Password** and **Google**.
3. **Firestore Database** → create in production mode. Suggested rules:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /projects/{projectId} {
         allow read, write: if request.auth != null
           && request.auth.uid == resource.data.ownerUid;
         allow create: if request.auth != null
           && request.auth.uid == request.resource.data.ownerUid;
       }
     }
   }
   ```

4. **Storage** → enable. Suggested rules:

   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /videos/{uid}/{file=**} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

5. Copy your web app config into `mobile/app.json` under `expo.extra.firebase*`.
6. Create OAuth 2.0 client IDs in Google Cloud Console (Web + iOS + Android +
   one for Expo Go) and paste them into `mobile/app.json` under
   `googleExpoClientId` / `googleIosClientId` / etc.

## Configure the backend (optional auth)

To verify Firebase ID tokens server-side:

1. Firebase Console → Project Settings → Service accounts → Generate new
   private key.
2. Save the JSON somewhere safe and set `FIREBASE_SERVICE_ACCOUNT` in
   `backend/.env` to the absolute path.

If you skip this, the backend runs in dev mode and trusts every request
(fine for local-only development).

## Talking from a physical phone to a Mac backend

`localhost` only resolves inside the simulator. For a real device:

```bash
# Find your Mac's LAN IP
ipconfig getifaddr en0
# e.g. 192.168.1.42 — set this in mobile/app.json:
#   expo.extra.backendUrl: "http://192.168.1.42:4000"
```

Make sure your phone is on the same Wi-Fi network and macOS firewall allows
incoming connections on port 4000.

## Status / what's intentionally out of scope for this MVP

In, working:

- Email + Google auth, JWT-based session via Firebase
- Camera record + gallery import (MP4 / MOV)
- Local Whisper transcription with auto language detection
- Per-segment text editing + bottom-aligned caption overlay during preview
- Lossless export (audio copy + near-lossless x264 video re-encode for burn-in)
- Save-to-gallery and system share

Out of scope (per the user's MVP request):

- Advanced caption styling (fonts, colors, opacity, shadows) — the SRT
  burn-in uses a sensible default style; per-frame caption position and
  drag-and-drop are next.
- Frame-by-frame timeline editing, trim/cut
- Auto-emojis, keyword highlighting, viral templates
- Background queueing / multi-job concurrency

The structure is laid out so each of those is an additive change rather
than a rewrite — caption styling is one extra screen + serializing style
fields into FFmpeg's `force_style`, etc.
