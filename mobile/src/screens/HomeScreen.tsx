import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { colors, radius, spacing } from '@/config/theme';
import { useAuthStore } from '@/store/authStore';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const nav = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hi}>Hi {user?.displayName || 'creator'} 👋</Text>
          <Text style={styles.title}>Make a captioned video</Text>
        </View>
        <Pressable onPress={() => nav.navigate('Profile')} style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.displayName || user?.email || 'C')[0].toUpperCase()}
          </Text>
        </Pressable>
      </View>

      <View style={styles.cards}>
        <ActionCard
          title="Record video"
          subtitle="Open camera and start filming"
          onPress={() => nav.navigate('Record')}
        />
        <ActionCard
          title="Upload from gallery"
          subtitle="Pick an existing video"
          onPress={() => nav.navigate('Upload')}
        />
      </View>

      <Text style={styles.tip}>
        Captions are generated on your local Mac via Whisper. Make sure the
        backend is running on the same network.
      </Text>
    </SafeAreaView>
  );
}

function ActionCard({
  title,
  subtitle,
  onPress,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
      ]}
    >
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  hi: { color: colors.textMuted, fontSize: 14 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  cards: { gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  cardSub: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  tip: {
    marginTop: spacing.xl,
    color: colors.textFaint,
    fontSize: 12,
    lineHeight: 18,
  },
});
