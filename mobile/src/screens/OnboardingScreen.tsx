import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Button from '@/components/Button';
import { colors, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

export default function OnboardingScreen() {
  const nav = useNavigation<Nav>();
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.hero}>
        <Text style={styles.logo}>Captrix</Text>
        <Text style={styles.tagline}>
          Auto-captions for creators. Record, caption, share — all on-device.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          title="Create account"
          onPress={() => nav.navigate('Signup')}
        />
        <Button
          title="I already have an account"
          variant="ghost"
          onPress={() => nav.navigate('Login')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
    paddingVertical: spacing.xl,
  },
  hero: { alignItems: 'center', marginTop: spacing.xxl },
  logo: {
    fontSize: 56,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: 1,
  },
  tagline: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    fontSize: 16,
    lineHeight: 22,
  },
  actions: { gap: spacing.sm },
});
