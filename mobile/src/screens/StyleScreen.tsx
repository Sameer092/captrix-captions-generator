import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import VideoWithCaptions from '@/components/VideoWithCaptions';
import { colors, fonts, radius, spacing } from '@/config/theme';
import {
  ANIMATION_LIST,
  FONT_LIST,
  HIGHLIGHT_PALETTE,
  PRESET_LIST,
  previewFontFamily,
} from '@/config/captionPresets';
import { useProjectStore } from '@/store/projectStore';
import { useStyleStore } from '@/store/styleStore';
import { generateRollingWindow, segmentsToWords } from '@/utils/rolling';
import type { RootStackParamList } from '@/navigation/RootNavigator';
import type {
  CaptionAnimation,
  CaptionFontFamily,
  CaptionFontSize,
  CaptionPosition,
  CaptionPreset,
} from '@/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Style'>;

const SIZE_OPTIONS: Array<{ key: CaptionFontSize; label: string }> = [
  { key: 'xs', label: 'XS' },
  { key: 'sm', label: 'S' },
  { key: 'md', label: 'M' },
  { key: 'lg', label: 'L' },
  { key: 'xl', label: 'XL' },
];

const POSITION_OPTIONS: Array<{ key: CaptionPosition; label: string }> = [
  { key: 'top', label: 'Top' },
  { key: 'middle', label: 'Middle' },
  { key: 'bottom', label: 'Bottom' },
];

export default function StyleScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const style = useStyleStore((s) => s.style);
  const autoEmoji = useStyleStore((s) => s.autoEmoji);
  const setAutoEmoji = useStyleStore((s) => s.setAutoEmoji);
  const applyPreset = useStyleStore((s) => s.applyPreset);
  const patchStyle = useStyleStore((s) => s.patchStyle);

  const [positionMs, setPositionMs] = useState(0);
  const [wordsPerCaption] = useState(3); // preview at N=3 so the style is visible
  const [dragMode, setDragMode] = useState(false);

  const displaySegments = useMemo(() => {
    if (!project) return [];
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

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.videoSection}>
        <VideoWithCaptions
          uri={project.videoUri}
          segments={displaySegments}
          onPositionMs={setPositionMs}
          draggable={dragMode}
          style={styles.videoWrap}
        />
        {dragMode && (
          <View style={styles.dragHint} pointerEvents="none">
            <Text style={styles.dragHintText}>
              Drag the caption to position it
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.controls}
        contentContainerStyle={styles.controlsInner}
      >
        <Section title="Preset">
          <View style={styles.row}>
            {PRESET_LIST.map((p) => {
              const active = style.preset === p.key;
              return (
                <Pressable
                  key={p.key}
                  onPress={() => applyPreset(p.key as CaptionPreset)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Animation">
          <View style={styles.row}>
            {ANIMATION_LIST.map((a) => {
              const active = style.animation === a.key;
              return (
                <Pressable
                  key={a.key}
                  onPress={() =>
                    patchStyle({ animation: a.key as CaptionAnimation })
                  }
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {a.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Font family">
          <View style={styles.row}>
            {FONT_LIST.map((f) => {
              const active = style.fontFamily === f.key;
              return (
                <Pressable
                  key={f.key}
                  onPress={() =>
                    patchStyle({ fontFamily: f.key as CaptionFontFamily })
                  }
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                      { fontFamily: previewFontFamily(f.key) },
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Highlight colour">
          <View style={styles.row}>
            {HIGHLIGHT_PALETTE.map((c) => {
              const active =
                style.highlightColor.toUpperCase() === c.toUpperCase();
              return (
                <Pressable
                  key={c}
                  onPress={() => patchStyle({ highlightColor: c })}
                  style={[
                    styles.swatch,
                    { backgroundColor: c },
                    active && styles.swatchActive,
                  ]}
                />
              );
            })}
          </View>
        </Section>

        <Section title="Font size">
          <View style={styles.row}>
            {SIZE_OPTIONS.map((o) => {
              const active = style.fontSize === o.key;
              return (
                <Pressable
                  key={o.key}
                  onPress={() => patchStyle({ fontSize: o.key })}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Position">
          <View style={styles.row}>
            {POSITION_OPTIONS.map((o) => {
              const active =
                style.position === o.key && !style.customPosition;
              return (
                <Pressable
                  key={o.key}
                  onPress={() => {
                    setDragMode(false);
                    patchStyle({ position: o.key });
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setDragMode((m) => !m)}
              style={[
                styles.chip,
                (dragMode || style.customPosition) && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  (dragMode || style.customPosition) && styles.chipTextActive,
                ]}
              >
                {dragMode ? 'Done' : 'Drag…'}
              </Text>
            </Pressable>
            {style.customPosition && (
              <Pressable
                onPress={() => {
                  setDragMode(false);
                  patchStyle({ customPosition: undefined });
                }}
                style={[styles.chip, styles.chipMuted]}
              >
                <Text style={styles.chipText}>Reset drag</Text>
              </Pressable>
            )}
          </View>
        </Section>

        <Section title="Background">
          <View style={styles.row}>
            <Pressable
              onPress={() => patchStyle({ showBox: false })}
              style={[styles.chip, !style.showBox && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  !style.showBox && styles.chipTextActive,
                ]}
              >
                None
              </Text>
            </Pressable>
            <Pressable
              onPress={() => patchStyle({ showBox: true })}
              style={[styles.chip, style.showBox && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  style.showBox && styles.chipTextActive,
                ]}
              >
                Black box
              </Text>
            </Pressable>
          </View>
        </Section>

        <Section title="Auto-emoji">
          <Text style={styles.help}>
            Adds a subtle emoji next to high-impact words like
            "fire", "idea", "perfect", "scam", "kya".
          </Text>
          <View style={styles.row}>
            <Pressable
              onPress={() => setAutoEmoji(false)}
              style={[styles.chip, !autoEmoji && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  !autoEmoji && styles.chipTextActive,
                ]}
              >
                Off
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAutoEmoji(true)}
              style={[styles.chip, autoEmoji && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, autoEmoji && styles.chipTextActive]}
              >
                On
              </Text>
            </Pressable>
          </View>
        </Section>

        <View style={styles.actions}>
          <Button
            title="Looks good — export"
            icon="checkmark-circle-outline"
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

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.textMuted, fontFamily: fonts.body, padding: spacing.lg },
  videoSection: { position: 'relative' },
  videoWrap: {
    height: 260,
    borderRadius: radius.lg,
    margin: spacing.md,
  },
  controls: { flex: 1 },
  controlsInner: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  section: { gap: spacing.xs },
  sectionLabel: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 52,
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
  },
  chipTextActive: { color: '#fff' },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchActive: {
    borderColor: '#fff',
  },
  chipMuted: {
    backgroundColor: 'transparent',
    borderColor: colors.danger,
  },
  help: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
  },
  actions: { gap: spacing.sm, marginTop: spacing.md },
  dragHint: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 999,
  },
  dragHintText: {
    color: '#fff',
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '700',
  },
});
