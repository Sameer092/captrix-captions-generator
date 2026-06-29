import React, { useMemo, useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import VideoWithCaptions from '@/components/VideoWithCaptions';
import RangeSlider from '@/components/RangeSlider';
import { colors, fonts, radius, spacing } from '@/config/theme';
import { useProjectStore } from '@/store/projectStore';
import { generateRollingWindow, segmentsToWords } from '@/utils/rolling';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Preview'>;

const fmtMs = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

const MODES: Array<{ value: number; label: string }> = [
  { value: 0, label: 'Full' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5' },
  { value: 6, label: '6' },
  { value: 7, label: '7' },
  { value: 8, label: '8' },
];

export default function PreviewScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const setTrim = useProjectStore((s) => s.setTrim);
  const addCut = useProjectStore((s) => s.addCut);
  const updateCut = useProjectStore((s) => s.updateCut);
  const removeCut = useProjectStore((s) => s.removeCut);
  const [positionMs, setPositionMs] = useState(0);
  const [wordsPerCaption, setWordsPerCaption] = useState(5);
  const [videoDurationMs, setVideoDurationMs] = useState(0);

  // Initialize trim window once we know the duration.
  useEffect(() => {
    if (!project) return;
    if (videoDurationMs > 0 && (project.trimEndMs ?? 0) === 0) {
      setTrim(project.trimStartMs ?? 0, videoDurationMs);
    }
  }, [project, videoDurationMs, setTrim]);

  const displaySegments = useMemo(() => {
    if (!project) return [];
    if (wordsPerCaption <= 0) return project.segments;
    const sourceWords =
      project.words && project.words.length > 0
        ? project.words
        : segmentsToWords(project.segments);
    return generateRollingWindow(sourceWords, wordsPerCaption);
  }, [project, wordsPerCaption]);

  if (!project) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  const trimStart = project.trimStartMs ?? 0;
  const trimEnd = project.trimEndMs ?? videoDurationMs;
  const isTrimmed =
    videoDurationMs > 0 &&
    (trimStart > 0 || trimEnd < videoDurationMs - 100);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <VideoWithCaptions
        uri={project.videoUri}
        segments={displaySegments}
        onPositionMs={setPositionMs}
        onDurationMs={(d) => {
          if (d !== videoDurationMs) setVideoDurationMs(d);
        }}
        style={styles.videoWrap}
      />

      <ScrollView contentContainerStyle={styles.controls}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Words per caption</Text>
          <View style={styles.modeRow}>
            {MODES.map((m) => {
              const active = m.value === wordsPerCaption;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => setWordsPerCaption(m.value)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {videoDurationMs > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Trim</Text>
              {isTrimmed && (
                <Pressable
                  onPress={() => setTrim(0, videoDurationMs)}
                  style={styles.resetBtn}
                >
                  <Text style={styles.resetBtnText}>Reset</Text>
                </Pressable>
              )}
            </View>
            <RangeSlider
              durationMs={videoDurationMs}
              startMs={trimStart}
              endMs={trimEnd}
              onChange={(s, e) => setTrim(s, e)}
            />
          </View>
        )}

        {videoDurationMs > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Cuts</Text>
              <Pressable
                onPress={() => {
                  // Add a 1-second cut centred on the current playhead.
                  const center = Math.max(
                    500,
                    Math.min(videoDurationMs - 500, positionMs)
                  );
                  addCut(
                    Math.max(0, center - 500),
                    Math.min(videoDurationMs, center + 500)
                  );
                }}
                style={styles.addBtn}
              >
                <Text style={styles.addBtnText}>+ Cut at playhead</Text>
              </Pressable>
            </View>
            {(project.cuts ?? []).length === 0 ? (
              <Text style={styles.emptyHint}>
                No cuts yet. Tap + to remove a section from the middle of
                the video. The kept pieces will be stitched together at
                export.
              </Text>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {(project.cuts ?? []).map((c) => (
                  <View key={c.id} style={styles.cutCard}>
                    <View style={styles.cutHeader}>
                      <Text style={styles.cutLabel}>
                        Cut {fmtMs(c.startMs)} – {fmtMs(c.endMs)} ·{' '}
                        {((c.endMs - c.startMs) / 1000).toFixed(1)}s
                      </Text>
                      <Pressable onPress={() => removeCut(c.id)}>
                        <Text style={styles.removeText}>Remove</Text>
                      </Pressable>
                    </View>
                    <RangeSlider
                      durationMs={videoDurationMs}
                      startMs={c.startMs}
                      endMs={c.endMs}
                      onChange={(s, e) => updateCut(c.id, { startMs: s, endMs: e })}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.actions}>
          <Button
            title="Customize style"
            icon="color-palette-outline"
            onPress={() => nav.navigate('Style')}
          />
          <Button
            title="Skip — export now"
            icon="arrow-forward"
            variant="secondary"
            onPress={() => nav.navigate('Export')}
          />
          <Button
            title="Back to editor"
            variant="ghost"
            onPress={() => nav.goBack()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.textMuted, fontFamily: fonts.body, padding: spacing.lg },
  videoWrap: {
    height: 300,
    borderRadius: radius.lg,
    margin: spacing.md,
  },
  controls: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  section: { gap: spacing.xs },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 44,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontWeight: '700',
    fontSize: 13,
  },
  chipTextActive: { color: '#fff' },
  resetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resetBtnText: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '600',
  },
  addBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  addBtnText: {
    color: '#fff',
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyHint: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
  cutCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  cutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cutLabel: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
  },
  removeText: {
    color: colors.danger,
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '700',
  },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
