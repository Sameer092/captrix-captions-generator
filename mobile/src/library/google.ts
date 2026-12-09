import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GOOGLE_AUTH } from '@config/constant';

WebBrowser.maybeCompleteAuthSession();

export const useGoogleAuth = () =>
  Google.useIdTokenAuthRequest({
    iosClientId: GOOGLE_AUTH.iosClientId,
    androidClientId: GOOGLE_AUTH.androidClientId,
    webClientId: GOOGLE_AUTH.webClientId,
  });
