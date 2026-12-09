import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { connect } from 'react-redux';
import VideoWithCaptions from '@components/VideoWithCaptions';
import { Button } from '@components/common';
import colors from '@colors';
import { Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';
import {
  ANIMATION_LIST,
  FONT_LIST,
  HIGHLIGHT_PALETTE,
  PRESET_LIST,
  previewFontFamily,
} from '@config/captionPresets';
import { generateRollingWindow, segmentsToWords } from '@utils/rolling';
import * as StyleActions from '@store/Style/actions';

const SIZES = [
  { key: 'xs', label: 'XS' },
  { key: 'sm', label: 'S' },
  { key: 'md', label: 'M' },
  { key: 'lg', label: 'L' },
  { key: 'xl', label: 'XL' },
];

const POSITIONS = [
  { key: 'top', label: 'Top' },
  { key: 'middle', label: 'Middle' },
  { key: 'bottom', label: 'Bottom' },
];

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      {children}
    </View>
  );
}

function Chip({ active, label, onPress, textStyle }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive, textStyle]}>{label}</Text>
    </Pressable>
  );
}

function StyleScreen({ navigation, project, style, autoEmoji, applyPreset, patchStyle, setAutoEmoji }) {
  const [dragMode, setDragMode] = useState(false);

  const displaySegments = useMemo(() => {
    if (!project) return [];
    const sourceWords =
      project.words && project.words.length > 0 ? project.words : segmentsToWords(project.segments);
    return generateRollingWindow(sourceWords, 3);
  }, [project]);

  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View>
        <VideoWithCaptions
          uri={project.videoUri}
          segments={displaySegments}
          draggable={dragMode}
          style={styles.videoWrap}
        />
        {dragMode && (
          <View style={styles.dragHint} pointerEvents="none">
            <Text style={styles.dragHintText}>Drag the caption to position it</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.flex} contentContainerStyle={styles.controls}>
        <Section title="Preset">
          <View style={styles.row}>
            {PRESET_LIST.map((p) => (
              <Chip
                key={p.key}
                active={style.preset === p.key}
                label={p.label}
                onPress={() => applyPreset(p.key)}
              />
            ))}
          </View>
        </Section>

        <Section title="Animation">
          <View style={styles.row}>
            {ANIMATION_LIST.map((a) => (
              <Chip
                key={a.key}
                active={style.animation === a.key}
                label={a.label}
                onPress={() => patchStyle({ animation: a.key })}
              />
            ))}
          </View>
        </Section>

        <Section title="Font family">
          <View style={styles.row}>
            {FONT_LIST.map((f) => (
              <Chip
                key={f.key}
                active={style.fontFamily === f.key}
                label={f.label}
                onPress={() => patchStyle({ fontFamily: f.key })}
                textStyle={{ fontFamily: previewFontFamily(f.key) }}
              />
            ))}
          </View>
        </Section>

        <Section title="Highlight colour">
          <View style={styles.row}>
            {HIGHLIGHT_PALETTE.map((c) => {
              const active = style.highlightColor.toUpperCase() === c.toUpperCase();
              return (
                <Pressable
                  key={c}
                  onPress={() => patchStyle({ highlightColor: c })}
                  style={[styles.swatch, { backgroundColor: c }, active && styles.swatchActive]}
                />
              );
            })}
          </View>
        </Section>

        <Section title="Font size">
          <View style={styles.row}>
            {SIZES.map((o) => (
              <Chip
                key={o.key}
                active={style.fontSize === o.key}
                label={o.label}
                onPress={() => patchStyle({ fontSize: o.key })}
              />
            ))}
          </View>
        </Section>

        <Section title="Position">
          <View style={styles.row}>
            {POSITIONS.map((o) => (
              <Chip
                key={o.key}
                active={style.position === o.key && !style.customPosition}
                label={o.label}
                onPress={() => {
                  setDragMode(false);
                  patchStyle({ position: o.key });
                }}
              />
            ))}
            <Chip
              active={dragMode || !!style.customPosition}
              label={dragMode ? 'Done' : 'Drag…'}
              onPress={() => setDragMode((m) => !m)}
            />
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
            <Chip active={!style.showBox} label="None" onPress={() => patchStyle({ showBox: false })} />
            <Chip active={style.showBox} label="Black box" onPress={() => patchStyle({ showBox: true })} />
          </View>
        </Section>

        <Section title="Auto-emoji">
          <Text style={styles.help}>
            Adds a subtle emoji next to high-impact words like "fire", "idea", "perfect".
          </Text>
          <View style={styles.row}>
            <Chip active={!autoEmoji} label="Off" onPress={() => setAutoEmoji(false)} />
            <Chip active={autoEmoji} label="On" onPress={() => setAutoEmoji(true)} />
          </View>
        </Section>

        <View style={styles.actions}>
          <Button
            label="Looks good — export"
            icon="checkmark-circle-outline"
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
  style: state.Style.style.get('style'),
  autoEmoji: state.Style.style.get('autoEmoji'),
});

export default connect(connectState, { ...StyleActions })(StyleScreen);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  flex: {
    flex: 1
  },
  empty: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    padding: wp(5)
  },
  videoWrap: {
    height: hp(32),
    borderRadius: wp(4.5),
    margin: wp(4)
  },
  controls: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(2.4),
    gap: hp(2)
  },
  section: {
    gap: hp(0.8)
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
    paddingVertical: hp(0.9),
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
  chipMuted: {
    backgroundColor: colors.transparent,
    borderColor: colors.danger
  },
  chipText: {
    fontFamily: Bold,
    fontSize: wp(3.4),
    color: colors.txtSecondary
  },
  chipTextActive: {
    color: colors.white
  },
  swatch: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(4.5),
    borderWidth: 2,
    borderColor: colors.transparent
  },
  swatchActive: {
    borderColor: colors.white
  },
  help: {
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtTertiary,
    lineHeight: wp(4.6)
  },
  actions: {
    gap: hp(1.2),
    marginTop: hp(1)
  },
  dragHint: {
    position: 'absolute',
    top: hp(1),
    alignSelf: 'center',
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.5),
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 999
  },
  dragHintText: {
    color: colors.white,
    fontFamily: Bold,
    fontSize: wp(2.8)
  }
});
