import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import FlashMessage from 'react-native-flash-message';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_900Black,
} from '@expo-google-fonts/inter';
import { Poppins_700Bold, Poppins_900Black } from '@expo-google-fonts/poppins';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { Pacifico_400Regular } from '@expo-google-fonts/pacifico';
import { store, persistor } from '@store/index';
import Loader from '@components/common/Loader';
import ErrorBoundary from '@components/common/ErrorBoundary';
import Main from '@stacks/index';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
    Poppins_700Bold,
    Poppins_900Black,
    Inter: Inter_700Bold,
    Poppins: Poppins_700Bold,
    'Bebas Neue': BebasNeue_400Regular,
    'Permanent Marker': PermanentMarker_400Regular,
    Pacifico: Pacifico_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <StatusBar style="light" />
            <ErrorBoundary>
              <Main />
            </ErrorBoundary>
            <Loader />
            <FlashMessage position="top" />
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
