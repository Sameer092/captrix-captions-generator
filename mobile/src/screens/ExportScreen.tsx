import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import { colors, radius, spacing } from '@/config/theme';
import { useProjectStore } from '@/store/projectStore';
import { exportVideo } from '@/services/api';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Export'>;

export default function ExportScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<string | null>(null);
  const [outputUri, setOutputUri] = useState<string | null>(null);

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
      setStage('Burning captions losslessly with FFmpeg…');
      const { url } = await exportVideo(project.videoUri, project.segments);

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
      <View style={styles.body}>
        <Text style={styles.title}>Export</Text>
        <Text style={styles.sub}>
          We render captions losslessly: your original resolution, bitrate, and
          frame rate are preserved.
        </Text>

        {!outputUri && (
          <Button
            title={busy ? 'Working…' : 'Export video'}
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
              <Text style={styles.doneText}>Ready ✓</Text>
            </View>
            <Button title="Save to gallery" onPress={onSaveToGallery} />
            <Button title="Share" variant="secondary" onPress={onShare} />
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
  title: { color: colors.text, fontSize: 26, fontWeight: '800' },
  sub: { color: colors.textMuted, lineHeight: 20 },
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
  stageText: { color: colors.textMuted, flex: 1 },
  donePill: {
    backgroundColor: 'rgba(63, 224, 160, 0.12)',
    borderColor: colors.success,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
  },
  doneText: { color: colors.success, fontWeight: '700' },
});
