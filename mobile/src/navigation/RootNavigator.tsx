import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from '@/store/authStore';
import { colors, fonts } from '@/config/theme';

import OnboardingScreen from '@/screens/OnboardingScreen';
import LoginScreen from '@/screens/LoginScreen';
import SignupScreen from '@/screens/SignupScreen';
import HomeScreen from '@/screens/HomeScreen';
import RecordScreen from '@/screens/RecordScreen';
import UploadScreen from '@/screens/UploadScreen';
import ProcessingScreen from '@/screens/ProcessingScreen';
import CaptionEditorScreen from '@/screens/CaptionEditorScreen';
import CaptionRangeScreen from '@/screens/CaptionRangeScreen';
import PreviewScreen from '@/screens/PreviewScreen';
import StyleScreen from '@/screens/StyleScreen';
import ExportScreen from '@/screens/ExportScreen';
import ProfileScreen from '@/screens/ProfileScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  Record: undefined;
  Upload: undefined;
  CaptionRange: { videoUri: string };
  Processing: {
    videoUri: string;
    captionStartMs?: number;
    captionEndMs?: number;
  };
  Editor: undefined;
  Preview: undefined;
  Style: undefined;
  Export: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    primary: colors.primary,
    border: colors.border,
  },
};

export default function RootNavigator() {
  const { user, ready } = useAuthStore();

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTitleStyle: {
            color: colors.text,
            fontFamily: fonts.heading,
            fontSize: 18,
          },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="Record" component={RecordScreen} />
            <Stack.Screen name="Upload" component={UploadScreen} />
            <Stack.Screen
              name="CaptionRange"
              component={CaptionRangeScreen}
              options={{ title: 'Caption Window' }}
            />
            <Stack.Screen
              name="Processing"
              component={ProcessingScreen}
              options={{ headerBackVisible: false, gestureEnabled: false }}
            />
            <Stack.Screen
              name="Editor"
              component={CaptionEditorScreen}
              options={{ title: 'Edit Captions' }}
            />
            <Stack.Screen name="Preview" component={PreviewScreen} />
            <Stack.Screen
              name="Style"
              component={StyleScreen}
              options={{ title: 'Caption Style' }}
            />
            <Stack.Screen name="Export" component={ExportScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Signup"
              component={SignupScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
