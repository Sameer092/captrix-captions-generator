import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import AuroraBackground from '@/components/ui/AuroraBackground';
import Icon, { IconName } from '@/components/ui/Icon';
import {
  colors,
  fonts,
  gradients,
  radius,
  shadow,
  spacing,
} from '@/config/theme';
import { useAuthStore } from '@/store/authStore';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);
  const initial = (user?.displayName || user?.email || 'C')[0].toUpperCase();

  return (
    <SafeAreaView style={styles.root}>
      <AuroraBackground />
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hi}>Hi {user?.displayName || 'creator'}</Text>
            <Text style={styles.title}>Let’s make something</Text>
          </View>
          <Pressable
            onPress={() => nav.navigate('Profile')}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>

        {/* Featured create card */}
        <Pressable onPress={() => nav.navigate('Record')}>
          {({ pressed }) => (
            <LinearGradient
              colors={gradients.brand}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.hero,
                shadow.glow,
                pressed && { transform: [{ scale: 0.99 }] },
              ]}
            >
              <Text style={styles.heroEyebrow}>NEW PROJECT</Text>
              <Text style={styles.heroTitle}>Record a captioned video</Text>
              <Text style={styles.heroSub}>
                Film, auto-caption and share — start now.
              </Text>
              <View style={styles.heroCta}>
                <Text style={styles.heroCtaText}>Open camera</Text>
                <Icon name="arrow-forward" size={16} color="#fff" />
              </View>
              <View style={styles.heroGlyph}>
                <Icon name="videocam" size={40} color="rgba(255,255,255,0.9)" />
              </View>
            </LinearGradient>
          )}
        </Pressable>

        <Text style={styles.sectionLabel}>Quick actions</Text>
        <View style={styles.grid}>
          <ActionCard
            icon="images-outline"
            tint={colors.accent}
            title="Upload"
            subtitle="From gallery"
            onPress={() => nav.navigate('Upload')}
          />
          <ActionCard
            icon="mic-outline"
            tint={colors.primary}
            title="Record"
            subtitle="New clip"
            onPress={() => nav.navigate('Record')}
          />
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipTitleRow}>
            <Icon name="bulb-outline" size={16} color={colors.text} />
            <Text style={styles.tipTitle}>Heads up</Text>
          </View>
          <Text style={styles.tip}>
            Captions are generated on your local Mac via Whisper. Make sure the
            backend is running on the same network.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionCard({
  icon,
  tint,
  title,
  subtitle,
  onPress,
}: {
  icon: IconName;
  tint: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        shadow.card,
        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={[styles.cardIcon, { backgroundColor: tint + '22' }]}>
        <Icon name={icon} size={22} color={tint} />
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  hi: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 14 },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    marginTop: 2,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontWeight: '800',
    fontSize: 18,
  },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: fonts.heading,
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#fff',
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    marginTop: 8,
    maxWidth: '80%',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 6,
    maxWidth: '85%',
  },
  heroCta: {
    marginTop: spacing.lg,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  heroCtaText: {
    color: '#fff',
    fontFamily: fonts.heading,
    fontWeight: '700',
    fontSize: 14,
  },
  heroGlyph: {
    position: 'absolute',
    right: 18,
    top: 18,
  },
  sectionLabel: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  grid: { flexDirection: 'row', gap: spacing.md },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 17,
    fontWeight: '700',
  },
  cardSub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: 2,
  },
  tipCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  tipTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  tipTitle: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 14,
    fontWeight: '700',
  },
  tip: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
});
