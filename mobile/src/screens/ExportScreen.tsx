import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import Icon from '@/components/ui/Icon';
import AuroraBackground from '@/components/ui/AuroraBackground';
import { colors, fonts, radius, spacing } from '@/config/theme';
import { useProjectStore } from '@/store/projectStore';
import { useStyleStore } from '@/store/styleStore';
import { exportVideo } from '@/services/api';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Export'>;

// 0 = classic full-sentence captions. 3-8 = rolling word-by-word window.
const CAPTION_MODES: Array<{ value: number; label: string }> = [
  { value: 0, label: 'Full' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
  { value: 6, label: '6' },
  { value: 7, label: '7' },
  { value: 8, label: '8' },
];

export default function ExportScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const captionStyle = useStyleStore((s) => s.style);
  const autoEmoji = useStyleStore((s) => s.autoEmoji);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<string | null>(null);
  const [outputUri, setOutputUri] = useState<string | null>(null);
  const [wordsPerCaption, setWordsPerCaption] = useState<number>(5);

  if (!project) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  const onExport = async () => {
    setBusy(true);
    setOutputUri(null);
    try {
      setStage(
        wordsPerCaption > 0
          ? `Building rolling captions (${wordsPerCaption} words/window)…`
          : 'Burning captions losslessly with FFmpeg…'
      );
      const { url } = await exportVideo(project.videoUri, project.segments, {
        wordsPerCaption,
        words: project.words,
        style: captionStyle,
        autoEmoji,
        trimStartMs: project.trimStartMs ?? 0,
        trimEndMs: project.trimEndMs ?? 0,
        cuts: project.cuts,
      });

      setStage('Downloading rendered video…');
      const target =
        FileSystem.documentDirectory + `captrix-${Date.now()}.mp4`;
      const dl = await FileSystem.downloadAsync(url, target);
      setOutputUri(dl.uri);
      setStage(null);
    } catch (e: any) {
      Alert.alert('Export failed', e?.message ?? 'Try again.');
      setStage(null);
    } finally {
      setBusy(false);
    }
  };

  const onSaveToGallery = async () => {
    if (!outputUri) return;
    const perm = await MediaLibrary.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to save.');
      return;
    }
    await MediaLibrary.saveToLibraryAsync(outputUri);
    Alert.alert('Saved', 'Video saved to your library.');
  };

  const onShare = async () => {
    if (!outputUri) return;
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing not available on this device.');
      return;
    }
    await Sharing.shareAsync(outputUri, {
      mimeType: 'video/mp4',
      dialogTitle: 'Share your captioned video',
    });
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <AuroraBackground />
      <View style={styles.body}>
        <Text style={styles.title}>Export</Text>
        <Text style={styles.sub}>
          Captions render losslessly. Audio stream is copied bit-for-bit;
          original resolution and frame rate are preserved.
        </Text>

        {!outputUri && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Words per caption</Text>
            <Text style={styles.sectionHelp}>
              "Full" shows the whole sentence. Pick 3–8 for TikTok-style
              rolling captions where words appear one-by-one.
            </Text>
            <View style={styles.modeRow}>
              {CAPTION_MODES.map((m) => {
                const active = m.value === wordsPerCaption;
                return (
                  <Pressable
                    key={m.value}
                    onPress={() => setWordsPerCaption(m.value)}
                    disabled={busy}
                    style={[
                      styles.modeChip,
                      active && styles.modeChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modeChipText,
                        active && styles.modeChipTextActive,
                      ]}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {!outputUri && (
          <Button
            title={busy ? 'Working…' : 'Export video'}
            icon="film-outline"
            onPress={onExport}
            loading={busy}
          />
        )}

        {busy && stage && (
          <View style={styles.stage}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.stageText}>{stage}</Text>
          </View>
        )}

        {outputUri && (
          <View style={{ gap: spacing.sm }}>
            <View style={styles.donePill}>
              <Icon name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.doneText}>Ready</Text>
            </View>
            <Button
              title="Save to gallery"
              icon="download-outline"
              onPress={onSaveToGallery}
            />
            <Button
              title="Share"
              icon="share-social-outline"
              variant="secondary"
              onPress={onShare}
            />
            <Button
              title="Back to home"
              variant="ghost"
              onPress={() => nav.popToTop()}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.textMuted, padding: spacing.lg },
  body: { flex: 1, padding: spacing.lg, gap: spacing.md, justifyContent: 'center' },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 28 },
  sub: { color: colors.textMuted, fontFamily: fonts.body, lineHeight: 20 },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  sectionLabel: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontWeight: '700',
    fontSize: 15,
  },
  sectionHelp: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modeChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    minWidth: 52,
    alignItems: 'center',
  },
  modeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeChipText: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontWeight: '700',
  },
  modeChipTextActive: { color: '#fff' },
  stage: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stageText: { color: colors.textMuted, fontFamily: fonts.body, flex: 1 },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(63, 224, 160, 0.12)',
    borderColor: colors.success,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
  },
  doneText: {
    color: colors.success,
    fontFamily: fonts.heading,
    fontWeight: '700',
  },
});
