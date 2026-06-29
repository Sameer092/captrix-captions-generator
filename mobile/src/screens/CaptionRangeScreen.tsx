import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import RangeSlider from '@/components/RangeSlider';
import VideoWithCaptions from '@/components/VideoWithCaptions';
import { colors, fonts, radius, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'CaptionRange'>;
type Rt = RouteProp<RootStackParamList, 'CaptionRange'>;

/**
 * Sits between video pick (Upload/Record) and Processing. Lets the user
 * pick a sub-range of the video to transcribe — useful when the speaker
 * stays quiet for the first few seconds, or only the middle of a video
 * actually has speech worth captioning.
 *
 * Skipping the silent prefix means:
 *   - Whisper finishes faster (less audio to process)
 *   - No hallucinated captions in the silent stretches
 *   - Captions still align with the full video (we add the offset back
 *     server-side before returning timestamps)
 */
export default function CaptionRangeScreen() {
  const nav = useNavigation<Nav>();
  const { params } = useRoute<Rt>();

  const [durationMs, setDurationMs] = useState(0);
  const [startMs, setStartMs] = useState(0);
  const [endMs, setEndMs] = useState(0);

  const onDuration = (d: number) => {
    if (d !== durationMs) {
      setDurationMs(d);
      // First time we learn the duration → default to "whole video".
      if (endMs === 0) setEndMs(d);
    }
  };

  const goNext = (useFullVideo: boolean) => {
    nav.replace('Processing', {
      videoUri: params.videoUri,
      captionStartMs: useFullVideo ? 0 : startMs,
      captionEndMs: useFullVideo ? 0 : endMs,
    });
  };

  const isWholeVideo =
    durationMs === 0 ||
    (startMs === 0 && Math.abs(endMs - durationMs) < 200);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.videoWrap}>
          <VideoWithCaptions
            uri={params.videoUri}
            segments={[]}
            onDurationMs={onDuration}
          />
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>Caption window</Text>
          <Text style={styles.help}>
            Captions only get generated for the time range you select. Use
            this to skip silent intros or only caption a specific clip in
            the middle of the video.
          </Text>

          {durationMs > 0 ? (
            <View style={styles.section}>
              <RangeSlider
                durationMs={durationMs}
                startMs={startMs}
                endMs={endMs}
                onChange={(s, e) => {
                  setStartMs(s);
                  setEndMs(e);
                }}
              />

              <View style={styles.shortcutsRow}>
                <Pressable
                  onPress={() => {
                    setStartMs(0);
                    setEndMs(durationMs);
                  }}
                  style={[styles.chip, isWholeVideo && styles.chipActive]}
                >
                  <Text style={styles.chipText}>Whole video</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    setStartMs(Math.min(durationMs - 500, 5_000))
                  }
                  style={styles.chip}
                >
                  <Text style={styles.chipText}>Skip first 5s</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    setStartMs(Math.min(durationMs - 500, 10_000))
                  }
                  style={styles.chip}
                >
                  <Text style={styles.chipText}>Skip first 10s</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    setStartMs(Math.min(durationMs - 500, 20_000))
                  }
                  style={styles.chip}
                >
                  <Text style={styles.chipText}>Skip first 20s</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Text style={styles.help}>Loading video…</Text>
          )}

          <View style={styles.actions}>
            <Button
              title={
                isWholeVideo
                  ? 'Generate captions for whole video'
                  : `Generate captions (${Math.round(
                      (endMs - startMs) / 1000
                    )}s window)`
              }
              icon="sparkles-outline"
              onPress={() => goNext(isWholeVideo)}
            />
            <Button
              title="Use whole video"
              variant="ghost"
              onPress={() => goNext(true)}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.lg },
  videoWrap: {
    height: 240,
    backgroundColor: '#000',
    borderRadius: radius.lg,
    margin: spacing.md,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 24 },
  help: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  section: { gap: spacing.sm },
  shortcutsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
  },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
