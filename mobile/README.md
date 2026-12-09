# Captrix — Mobile (Expo / React Native)

Mobile app for recording or importing video, generating captions through the
local backend (whisper.cpp on Apple Silicon), editing and styling them,
previewing, and exporting.

## Quick start

```bash
# in Captrix/mobile
npm install
cp .env.example .env    # Firebase + Google + backend URL
npx expo start
```

Open the QR code in the Expo Go app on your phone, or press `i` to launch the
iOS simulator. (Camera recording works best on a real device.)

> If you test on a physical device, set `EXPO_PUBLIC_BACKEND_URL` to your Mac's
> LAN IP, e.g. `http://192.168.1.10:4000`. `localhost` only works in the simulator.

## Configure Firebase

1. Create a Firebase project and add a Web app to it.
2. Copy the config into `.env` (see `.env.example`).
3. In Firebase Console → Authentication → Sign-in method, enable
   **Email/Password** and **Google**.
4. Create OAuth client IDs in Google Cloud Console (iOS, Android and Web)
   and add them to `.env`.

## Configure Firestore

Create the database, then paste `../firebase/firestore.rules` into
Firebase Console → Firestore Database → Rules and publish. Each project
document is readable and writable only by its owner.

## Scripts

```bash
npm run lint   # ESLint
npm test       # Jest: reducers and rolling-caption logic
```

`npm install` relies on `.npmrc` (`legacy-peer-deps=true`) because
`redux-persist-transform-immutable` declares an old peer version.

## Folder layout

```
src/
  config/      constants (env keys), caption presets
  library/     Firebase init, Google auth hook
  components/  CaptionOverlay, VideoWithCaptions, RangeSlider, common/ (Button, Header, TextField…)
  store/       Redux + Immutable: Auth, Project, Style, Common, Loader
  stacks/      AuthStack, MainStack
  routes/      Auth: Onboarding → Login / SignUp
               Main: Home → Record / Upload → CaptionRange → Processing
                     → Editor → Style → Preview → Export, Profile
  utils/       wp/hp helpers, rolling-caption helper
```

State is managed with Redux, Redux Thunk and Redux Persist. Forms use Formik and Yup.
