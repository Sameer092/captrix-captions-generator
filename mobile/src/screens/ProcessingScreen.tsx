import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import AuroraBackground from '@/components/ui/AuroraBackground';
import Icon from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/authStore';
import { useProjectStore } from '@/store/projectStore';
import { transcribeVideo } from '@/services/api';
import { saveProject } from '@/services/firestore';
import type { Project } from '@/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Processing'>;
type Rt = RouteProp<RootStackParamList, 'Processing'>;

const newId = () =>
  Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function ProcessingScreen() {
  const nav = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const user = useAuthStore((s) => s.user);
  const setProject = useProjectStore((s) => s.setProject);

  const [stage, setStage] = useState('Preparing audio…');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!user) throw new Error('You must be signed in.');
        const windowStart = params.captionStartMs ?? 0;
        const windowEnd = params.captionEndMs ?? 0;
        const windowed = windowStart > 0 || windowEnd > 0;
        setStage(
          windowed
            ? `Transcribing ${Math.round(
                (windowEnd - windowStart) / 1000
              )}s window…`
            : 'Sending video to local Whisper server…'
        );
        const { language, segments, words } = await transcribeVideo(
          params.videoUri,
          {
            captionStartMs: windowStart,
            captionEndMs: windowEnd,
          }
        );
        if (cancelled) return;
        setStage('Saving project…');
        const project: Project = {
          id: newId(),
          ownerUid: user.uid,
          title: `Video ${new Date().toLocaleString()}`,
          videoUri: params.videoUri,
          durationMs:
            words.length > 0
              ? Math.max(...words.map((w) => w.endMs))
              : segments.length > 0
              ? Math.max(...segments.map((s) => s.endMs))
              : 0,
          language,
          segments,
          words,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setProject(project);
        // best-effort cloud save; ignore failure (no internet, etc.)
        saveProject(project).catch(() => {});
        nav.replace('Editor');
      } catch (e: any) {
        if (cancelled) return;
        setError(e?.message ?? 'Something went wrong.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.videoUri]);

  if (error) {
    return (
      <SafeAreaView style={styles.root}>
        <AuroraBackground />
        <View style={styles.body}>
          <View style={[styles.iconBadge, styles.iconBadgeError]}>
            <Icon name="alert-circle-outline" size={32} color={colors.danger} />
          </View>
          <Text style={styles.title}>Couldn’t generate captions</Text>
          <Text style={styles.error}>{error}</Text>
          <Text style={styles.helper}>
            Make sure the local backend is running and your phone can reach it.
            On a physical device, set EXPO_PUBLIC_BACKEND_URL to your Mac’s LAN
            IP (e.g. http://192.168.1.10:4000).
          </Text>
          <View style={{ height: spacing.sm }} />
          <Button
            title="Back"
            icon="arrow-back"
            variant="secondary"
            onPress={() => nav.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <AuroraBackground />
      <View style={styles.body}>
        <View style={styles.spinnerWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
        <Text style={styles.title}>Generating captions</Text>
        <Text style={styles.stage}>{stage}</Text>
        <Text style={styles.helper}>
          We extract audio and run Whisper locally on your Mac. Time depends on
          video length and the model size.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  spinnerWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeError: {
    backgroundColor: colors.danger + '1A',
    borderColor: colors.danger + '55',
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 22,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  stage: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 15,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  helper: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    lineHeight: 20,
  },
});
