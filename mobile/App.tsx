import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Inter_700Bold, Inter_900Black } from '@expo-google-fonts/inter';
import { Poppins_700Bold, Poppins_900Black } from '@expo-google-fonts/poppins';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico';

import RootNavigator from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/authStore';
import { subscribeToAuthChanges } from '@/services/auth';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const setUser = useAuthStore((s) => s.setUser);
  const setReady = useAuthStore((s) => s.setReady);

  // Bundled stylish fonts. Each is registered under its display name
  // ("Inter", "Poppins", etc.) so it matches the strings in
  // captionPresets.ts. The export uses the same names — make sure the
  // same TTFs are available to libass on the backend (see
  // backend/scripts/setup-fonts.sh).
  const [fontsLoaded] = useFonts({
    Inter: Inter_700Bold,
    Inter_900Black,
    Poppins: Poppins_700Bold,
    Poppins_900Black,
    'Bebas Neue': BebasNeue_400Regular,
    'Permanent Marker': PermanentMarker_400Regular,
    Pacifico: Pacifico_400Regular,
  });

  useEffect(() => {
    const unsub = subscribeToAuthChanges((user) => {
      setUser(user);
      setReady(true);
      if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
    });
    return unsub;
  }, [setUser, setReady, fontsLoaded]);

  // Don't render the rest of the app until fonts have loaded so the
  // initial style chips don't pop in with a different face.
  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <RootNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
