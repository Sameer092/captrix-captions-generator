import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import AuroraBackground from '@/components/ui/AuroraBackground';
import BrandMark from '@/components/ui/BrandMark';
import { colors, fonts, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;

export default function OnboardingScreen() {
  const nav = useNavigation<Nav>();
  return (
    <SafeAreaView style={styles.root}>
      <AuroraBackground />
      <View style={styles.hero}>
        <BrandMark size={84} />
        <Text style={styles.logo}>Captrix</Text>
        <Text style={styles.tagline}>
          Auto-captions for creators. Record, caption, share — all on-device.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button title="Create account" onPress={() => nav.navigate('Signup')} />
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
  hero: { alignItems: 'center', marginTop: spacing.xxl, gap: spacing.md },
  logo: {
    fontSize: 52,
    fontFamily: fonts.display,
    color: colors.text,
    letterSpacing: 1,
    marginTop: spacing.sm,
  },
  tagline: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 23,
    paddingHorizontal: spacing.md,
  },
  actions: { gap: spacing.sm },
});
