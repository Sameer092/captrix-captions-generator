# Captrix — Mobile (Expo / React Native)

MVP mobile app for recording or importing video, generating captions via the
local backend (whisper.cpp on Apple Silicon), editing captions, previewing,
and exporting losslessly.

## Quick start

```bash
# in /Captrix/mobile
npm install
# fill in Firebase + Google + backend URL in app.json or .env
npx expo start
```

Open the QR code in the Expo Go app on your phone, or press `i` to launch the
iOS simulator. (Camera recording works best on a real device.)

> If you test on a physical device, set `EXPO_PUBLIC_BACKEND_URL` (or
> `extra.backendUrl` in `app.json`) to your Mac's LAN IP, e.g.
> `http://192.168.1.10:4000`. `localhost` only works in the simulator.

## Configure Firebase

1. Create a Firebase project and add a Web app to it.
2. Copy the config into `app.json` under `expo.extra.firebase*` or into a
   `.env` file (see `.env.example`).
3. In Firebase Console → Authentication → Sign-in method, enable
   **Email/Password** and **Google**.
4. Create OAuth client IDs in Google Cloud Console (one each for iOS,
   Android, Web, and Expo Go) and paste them into `app.json`.

## Configure Firestore + Storage

- Firestore: create a `projects` collection. Use the suggested security rules
  in the root README.
- Storage: enabled by default; uploads go to `videos/{uid}/...`.

## Folder layout

```
src/
  config/     Firebase init, design tokens
  navigation/ React Navigation root stack
  screens/    Splash → Onboarding → Auth → Home → Record/Upload → Processing
              → Caption Editor → Preview → Export → Profile
  components/ Shared UI (Button, CaptionOverlay)
  services/   auth, google, storage, firestore, api (talks to local backend)
  store/      Zustand stores (auth, current project)
  types/      TS types for project/segments/users
```
