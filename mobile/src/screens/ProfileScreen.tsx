import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from '@/components/Button';
import { colors, radius, spacing } from '@/config/theme';
import { useAuthStore } from '@/store/authStore';
import { signOut } from '@/services/auth';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.body}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.displayName || user?.email || 'C')[0].toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>
          {user?.displayName || 'Captrix creator'}
        </Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={{ height: spacing.xl }} />

        <Button
          title="Sign out"
          variant="secondary"
          onPress={() =>
            signOut().catch((e) =>
              Alert.alert('Sign out failed', String(e?.message ?? e))
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '900' },
  name: { color: colors.text, fontSize: 22, fontWeight: '800' },
  email: { color: colors.textMuted, marginTop: 4 },
});
