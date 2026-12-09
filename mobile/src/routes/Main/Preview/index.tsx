import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { connect } from 'react-redux';
import VideoWithCaptions from '@components/VideoWithCaptions';
import RangeSlider from '@components/RangeSlider';
import { Button } from '@components/common';
import colors from '@colors';
import { Bold, Regular } from '@fonts';
import { wp, hp, formatTime } from '@utils/utilities';
import { generateRollingWindow, segmentsToWords } from '@utils/rolling';
import * as ProjectActions from '@store/Project/actions';
import * as StyleActions from '@store/Style/actions';

const MODES = [0, 3, 4, 5, 6, 7, 8];

function Preview({
  navigation,
  project,
  wordsPerCaption,
  setWordsPerCaption,
  setTrim,
  addCut,
  updateCut,
  removeCut,
}) {
  const [positionMs, setPositionMs] = useState(0);
  const [videoDurationMs, setVideoDurationMs] = useState(0);

  useEffect(() => {
    if (!project) return;
    if (videoDurationMs > 0 && (project.trimEndMs ?? 0) === 0) {
      setTrim(project.trimStartMs ?? 0, videoDurationMs);
    }
  }, [project, videoDurationMs]);

  const displaySegments = useMemo(() => {
    if (!project) return [];
    if (wordsPerCaption <= 0) return project.segments;
    const sourceWords =
      project.words && project.words.length > 0 ? project.words : segmentsToWords(project.segments);
    return generateRollingWindow(sourceWords, wordsPerCaption);
  }, [project, wordsPerCaption]);

  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  const trimStart = project.trimStartMs ?? 0;
  const trimEnd = project.trimEndMs ?? videoDurationMs;
  const isTrimmed = videoDurationMs > 0 && (trimStart > 0 || trimEnd < videoDurationMs - 100);
  const cuts = project.cuts ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <VideoWithCaptions
        uri={project.videoUri}
        segments={displaySegments}
        onPositionMs={setPositionMs}
        onDurationMs={(d) => d !== videoDurationMs && setVideoDurationMs(d)}
        style={styles.videoWrap}
      />

      <ScrollView contentContainerStyle={styles.controls}>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Words per caption</Text>
          <View style={styles.row}>
            {MODES.map((m) => {
              const active = m === wordsPerCaption;
              return (
                <Pressable
                  key={m}
                  onPress={() => setWordsPerCaption(m)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {m === 0 ? 'Full' : m}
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
                <Pressable onPress={() => setTrim(0, videoDurationMs)} style={styles.smallBtn}>
                  <Text style={styles.smallBtnText}>Reset</Text>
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
                  const center = Math.max(500, Math.min(videoDurationMs - 500, positionMs));
                  addCut(Math.max(0, center - 500), Math.min(videoDurationMs, center + 500));
                }}
                style={[styles.smallBtn, styles.addBtn]}
              >
                <Text style={styles.addBtnText}>+ Cut at playhead</Text>
              </Pressable>
            </View>
            {cuts.length === 0 ? (
              <Text style={styles.emptyHint}>
                No cuts yet. Tap + to remove a section from the middle of the video.
              </Text>
            ) : (
              <View style={{ gap: hp(1) }}>
                {cuts.map((c) => (
                  <View key={c.id} style={styles.cutCard}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.cutLabel}>
                        Cut {formatTime(c.startMs)} – {formatTime(c.endMs)}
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
            label="Customize style"
            icon="color-palette-outline"
            onPress={() => navigation.navigate('Style')}
          />
          <Button
            label="Skip — export now"
            icon="arrow-forward"
            variant="secondary"
            onPress={() => navigation.navigate('Export')}
          />
          <Button label="Back to editor" variant="ghost" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  project: state.Project.project.get('current'),
  wordsPerCaption: state.Style.style.get('wordsPerCaption') ?? 5,
});

export default connect(connectState, { ...ProjectActions, ...StyleActions })(Preview);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  empty: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    padding: wp(5)
  },
  videoWrap: {
    height: hp(38),
    borderRadius: wp(4.5),
    margin: wp(4)
  },
  controls: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(2.4),
    gap: hp(2.4)
  },
  section: {
    gap: hp(0.8)
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  sectionLabel: {
    fontFamily: Bold,
    fontSize: wp(3),
    color: colors.txtSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5)
  },
  chip: {
    paddingVertical: hp(0.8),
    paddingHorizontal: wp(3.5),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: wp(11),
    alignItems: 'center'
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    fontFamily: Bold,
    fontSize: wp(3.4),
    color: colors.txtSecondary
  },
  chipTextActive: {
    color: colors.white
  },
  smallBtn: {
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.5),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border
  },
  smallBtnText: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    color: colors.txtSecondary
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  addBtnText: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    color: colors.white
  },
  emptyHint: {
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtTertiary,
    lineHeight: wp(4.6)
  },
  cutCard: {
    backgroundColor: colors.surface,
    borderRadius: wp(3.5),
    padding: wp(2.5),
    borderWidth: 1,
    borderColor: colors.border,
    gap: hp(0.8)
  },
  cutLabel: {
    fontFamily: Bold,
    fontSize: wp(3),
    color: colors.txtPrimary
  },
  removeText: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    color: colors.danger
  },
  actions: {
    gap: hp(1.2),
    marginTop: hp(1)
  }
});
