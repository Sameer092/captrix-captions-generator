import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import Field from '@/components/ui/Field';
import AuroraBackground from '@/components/ui/AuroraBackground';
import BrandMark from '@/components/ui/BrandMark';
import { colors, fonts, spacing } from '@/config/theme';
import { signInWithEmail, signInWithGoogleIdToken } from '@/services/auth';
import { useGoogleAuth } from '@/services/google';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Login'>;

export default function LoginScreen() {
  const nav = useNavigation<Nav>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [request, response, promptAsync] = useGoogleAuth();

  useEffect(() => {
    const idToken =
      response?.type === 'success'
        ? // expo-auth-session returns id_token in params for useIdTokenAuthRequest
          (response.params as { id_token?: string }).id_token
        : null;
    if (idToken) {
      signInWithGoogleIdToken(idToken).catch((e) =>
        Alert.alert('Google sign-in failed', String(e?.message ?? e))
      );
    }
  }, [response]);

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (e: any) {
      Alert.alert('Sign in failed', e?.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <AuroraBackground />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <BrandMark size={56} />
            <Text style={styles.brandName}>Captrix</Text>
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to keep creating captioned videos.
          </Text>

          <View style={styles.form}>
            <Field
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Field
              label="Password"
              icon="lock-closed-outline"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secure
            />

            <Pressable
              hitSlop={8}
              style={styles.forgot}
              onPress={() =>
                Alert.alert(
                  'Reset password',
                  'Contact support to reset your password.'
                )
              }
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>

            <Button title="Sign in" onPress={onLogin} loading={loading} />

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.line} />
            </View>

            <Button
              title="Continue with Google"
              icon="logo-google"
              variant="secondary"
              onPress={() => promptAsync()}
              disabled={!request}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don’t have an account? </Text>
            <Pressable hitSlop={8} onPress={() => nav.navigate('Signup')}>
              <Text style={styles.footerLink}>Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.xl,
  },
  brandName: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 15,
    marginTop: 6,
    marginBottom: spacing.xl,
  },
  form: { gap: spacing.xs },
  forgot: { alignSelf: 'flex-end', marginBottom: spacing.md, marginTop: -4 },
  forgotText: {
    color: colors.accent,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 12,
    paddingHorizontal: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  footerLink: {
    color: colors.primary,
    fontFamily: fonts.heading,
    fontWeight: '700',
    fontSize: 14,
  },
});
