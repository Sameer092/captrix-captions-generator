import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import Constants from 'expo-constants';

WebBrowser.maybeCompleteAuthSession();

const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string>;

/**
 * Hook wrapper around expo-auth-session's Google provider. Returns the
 * tuple [request, response, promptAsync] just like the underlying hook.
 *
 * Usage:
 *   const [request, response, promptAsync] = useGoogleAuth();
 *   useEffect(() => {
 *     if (response?.type === 'success' && response.authentication?.idToken) {
 *       signInWithGoogleIdToken(response.authentication.idToken);
 *     }
 *   }, [response]);
 */
export const useGoogleAuth = () =>
  Google.useIdTokenAuthRequest({
    expoClientId:
      process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID ||
      extra.googleExpoClientId,
    iosClientId:
      process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
      extra.googleIosClientId,
    androidClientId:
      process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
      extra.googleAndroidClientId,
    webClientId:
      process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
      extra.googleWebClientId,
  });
