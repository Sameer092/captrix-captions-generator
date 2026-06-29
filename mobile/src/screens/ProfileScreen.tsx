import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';

import Button from '@/components/Button';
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
import { signOut } from '@/services/auth';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const initial = (user?.displayName || user?.email || 'C')[0].toUpperCase();
  const version = Constants.expoConfig?.version ?? '0.1.0';

  const onSignOut = () =>
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () =>
          signOut().catch((e) =>
            Alert.alert('Sign out failed', String(e?.message ?? e))
          ),
      },
    ]);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <AuroraBackground />
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={gradients.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.headerCard, shadow.card]}
        >
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.avatar, shadow.glow]}
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </LinearGradient>
          <Text style={styles.name}>
            {user?.displayName || 'Captrix creator'}
          </Text>
          {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
          <View style={styles.badge}>
            <Icon name="sparkles" size={12} color={colors.primary} />
            <Text style={styles.badgeText}>Creator</Text>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <InfoRow
            icon="person-circle-outline"
            label="Account"
            value={user?.email ?? '—'}
          />
          <Divider />
          <InfoRow
            icon="key-outline"
            label="Sign-in method"
            value={user?.email ? 'Email' : 'Google'}
          />
          <Divider />
          <InfoRow icon="cube-outline" label="App version" value={version} />
        </View>

        <View style={{ height: spacing.xl }} />

        <Button
          title="Sign out"
          icon="log-out-outline"
          variant="secondary"
          onPress={onSignOut}
        />
        <Text style={styles.footer}>Made for creators · Captrix</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={colors.textMuted} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  headerCard: {
    alignItems: 'center',
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    color: '#fff',
    fontSize: 34,
    fontFamily: fonts.display,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 22,
  },
  email: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 4,
  },
  badge: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary + '22',
    borderColor: colors.primary + '55',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  badgeText: {
    color: colors.primary,
    fontFamily: fonts.heading,
    fontWeight: '700',
    fontSize: 12,
  },
  section: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  rowIcon: { width: 28 },
  rowLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    color: colors.text,
    fontFamily: fonts.heading,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: spacing.md,
  },
  divider: { height: 1, backgroundColor: colors.border },
  footer: {
    textAlign: 'center',
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: spacing.lg,
  },
});
