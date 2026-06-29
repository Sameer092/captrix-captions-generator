import React, { useState } from 'react';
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
import Icon from '@/components/ui/Icon';
import AuroraBackground from '@/components/ui/AuroraBackground';
import BrandMark from '@/components/ui/BrandMark';
import { colors, fonts, spacing } from '@/config/theme';
import { signUpWithEmail } from '@/services/auth';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Signup'>;

const PERKS = [
  'On-device captions, no cloud upload',
  'Studio-grade styles in a tap',
  'Record, caption & share in minutes',
];

export default function SignupScreen() {
  const nav = useNavigation<Nav>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const strong = password.length >= 6;

  const onSignup = async () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Enter email and a password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Use at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUpWithEmail(email.trim(), password, name.trim() || undefined);
    } catch (e: any) {
      Alert.alert('Sign up failed', e?.message ?? 'Please try again.');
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

          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            Join creators captioning videos in seconds.
          </Text>

          <View style={styles.perks}>
            {PERKS.map((p) => (
              <View key={p} style={styles.perkRow}>
                <Icon name="checkmark-circle" size={16} color={colors.accent} />
                <Text style={styles.perkText}>{p}</Text>
              </View>
            ))}
          </View>

          <View style={styles.form}>
            <Field
              label="Display name"
              icon="person-outline"
              placeholder="Optional"
              value={name}
              onChangeText={setName}
            />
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
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secure
            />
            {password.length > 0 ? (
              <View style={styles.hintRow}>
                {strong ? (
                  <Icon
                    name="checkmark-circle"
                    size={14}
                    color={colors.success}
                  />
                ) : null}
                <Text style={[styles.hint, strong && styles.hintOk]}>
                  {strong ? 'Looks good' : 'Use at least 6 characters'}
                </Text>
              </View>
            ) : null}

            <Button
              title="Create account"
              onPress={onSignup}
              loading={loading}
              style={{ marginTop: spacing.md }}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable hitSlop={8} onPress={() => nav.navigate('Login')}>
              <Text style={styles.footerLink}>Sign in</Text>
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
    marginBottom: spacing.lg,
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
    fontSize: 30,
    lineHeight: 36,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 15,
    marginTop: 6,
  },
  perks: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    gap: 10,
  },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  perkText: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  form: { gap: spacing.xs },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 4,
    marginTop: -2,
  },
  hint: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  hintOk: { color: colors.success },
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
