import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RangeSlider from '@components/RangeSlider';
import VideoWithCaptions from '@components/VideoWithCaptions';
import { Button } from '@components/common';
import colors from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

const SHORTCUTS = [
  { label: 'Skip first 5s', ms: 5000 },
  { label: 'Skip first 10s', ms: 10000 },
  { label: 'Skip first 20s', ms: 20000 },
];

function CaptionRange({ navigation, route }) {
  const { videoUri } = route.params;
  const [durationMs, setDurationMs] = useState(0);
  const [startMs, setStartMs] = useState(0);
  const [endMs, setEndMs] = useState(0);

  const onDuration = (d) => {
    if (d !== durationMs) {
      setDurationMs(d);
      if (endMs === 0) setEndMs(d);
    }
  };

  const isWholeVideo = durationMs === 0 || (startMs === 0 && Math.abs(endMs - durationMs) < 200);

  const goNext = (useFullVideo) => {
    navigation.replace('Processing', {
      videoUri,
      captionStartMs: useFullVideo ? 0 : startMs,
      captionEndMs: useFullVideo ? 0 : endMs,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.videoWrap}>
          <VideoWithCaptions uri={videoUri} segments={[]} onDurationMs={onDuration} />
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>Caption window</Text>
          <Text style={styles.help}>
            Captions only get generated for the time range you select. Use this to skip silent
            intros or only caption a specific clip in the middle of the video.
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
              <View style={styles.chips}>
                <Pressable
                  onPress={() => {
                    setStartMs(0);
                    setEndMs(durationMs);
                  }}
                  style={[styles.chip, isWholeVideo && styles.chipActive]}
                >
                  <Text style={styles.chipText}>Whole video</Text>
                </Pressable>
                {SHORTCUTS.map((s) => (
                  <Pressable
                    key={s.label}
                    onPress={() => setStartMs(Math.min(durationMs - 500, s.ms))}
                    style={styles.chip}
                  >
                    <Text style={styles.chipText}>{s.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <Text style={styles.help}>Loading video…</Text>
          )}

          <View style={styles.actions}>
            <Button
              label={
                isWholeVideo
                  ? 'Generate captions for whole video'
                  : `Generate captions (${Math.round((endMs - startMs) / 1000)}s window)`
              }
              icon="sparkles-outline"
              onPress={() => goNext(isWholeVideo)}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default CaptionRange;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  scroll: {
    paddingBottom: hp(2.4)
  },
  videoWrap: {
    height: hp(30),
    backgroundColor: colors.black,
    borderRadius: wp(4.5),
    margin: wp(4),
    overflow: 'hidden'
  },
  body: {
    paddingHorizontal: wp(4),
    gap: hp(2)
  },
  title: {
    fontFamily: Black,
    fontSize: wp(6),
    color: colors.txtPrimary
  },
  help: {
    fontFamily: Regular,
    fontSize: wp(3.4),
    color: colors.txtSecondary,
    lineHeight: wp(5)
  },
  section: {
    gap: hp(1.4)
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5),
    marginTop: hp(1)
  },
  chip: {
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.9),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    fontFamily: Bold,
    fontSize: wp(3),
    color: colors.txtPrimary
  },
  actions: {
    marginTop: hp(2)
  }
});
