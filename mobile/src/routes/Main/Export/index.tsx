import React, { useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { connect } from 'react-redux';
import { Aurora, Button, Icon } from '@components/common';
import colors from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';
import * as ProjectActions from '@store/Project/actions';
import * as StyleActions from '@store/Style/actions';

const MODES = [0, 3, 4, 5, 6, 7, 8];

function Export({
  navigation,
  project,
  style,
  autoEmoji,
  wordsPerCaption,
  setWordsPerCaption,
  exportProject,
}) {
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(null);
  const [outputUri, setOutputUri] = useState(null);

  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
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
          : 'Burning captions into the video with FFmpeg…',
      );
      const { url, headers } = await exportProject(project.videoUri, project.segments, {
        wordsPerCaption,
        words: project.words,
        style,
        autoEmoji,
        trimStartMs: project.trimStartMs ?? 0,
        trimEndMs: project.trimEndMs ?? 0,
        cuts: project.cuts,
      });
      setStage('Downloading rendered video…');
      const target = `${FileSystem.documentDirectory}captrix-${Date.now()}.mp4`;
      const dl = await FileSystem.downloadAsync(url, target, { headers });
      if (dl.status !== 200) {
        await FileSystem.deleteAsync(target, { idempotent: true });
        throw new Error(`Download failed (${dl.status}).`);
      }
      setOutputUri(dl.uri);
      setStage(null);
    } catch (e) {
      Alert.alert('Export failed', e.message || 'Try again.');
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
    try {
      await MediaLibrary.saveToLibraryAsync(outputUri);
      Alert.alert('Saved', 'Video saved to your library.');
    } catch (e) {
      Alert.alert('Could not save', e.message || 'Try again.');
    }
  };

  const onShare = async () => {
    if (!outputUri) return;
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing not available on this device.');
      return;
    }
    try {
      await Sharing.shareAsync(outputUri, {
        mimeType: 'video/mp4',
        dialogTitle: 'Share your captioned video',
      });
    } catch (e) {
      Alert.alert('Could not share', e.message || 'Try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Aurora />
      <View style={styles.body}>
        <Text style={styles.title}>Export</Text>
        <Text style={styles.sub}>
          Captions are burned into the video on your Mac. Original resolution and frame rate are
          kept.
        </Text>

        {!outputUri && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Words per caption</Text>
            <Text style={styles.sectionHelp}>
              "Full" shows the whole sentence. Pick 3–8 for TikTok-style rolling captions.
            </Text>
            <View style={styles.row}>
              {MODES.map((m) => {
                const active = m === wordsPerCaption;
                return (
                  <Pressable
                    key={m}
                    disabled={busy}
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
        )}

        {!outputUri && (
          <Button label={busy ? 'Working…' : 'Export video'} icon="film-outline" loading={busy} onPress={onExport} />
        )}

        {busy && stage && (
          <View style={styles.stage}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.stageText}>{stage}</Text>
          </View>
        )}

        {outputUri && (
          <View style={{ gap: hp(1.2) }}>
            <View style={styles.donePill}>
              <Icon name="checkmark-circle" size={wp(4)} color={colors.success} />
              <Text style={styles.doneText}>Ready</Text>
            </View>
            <Button label="Save to gallery" icon="download-outline" onPress={onSaveToGallery} />
            <Button label="Share" icon="share-social-outline" variant="secondary" onPress={onShare} />
            <Button label="Back to home" variant="ghost" onPress={() => navigation.popToTop()} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  project: state.Project.project.get('current'),
  style: state.Style.style.get('style'),
  autoEmoji: state.Style.style.get('autoEmoji'),
  wordsPerCaption: state.Style.style.get('wordsPerCaption') ?? 5,
});

export default connect(connectState, { ...ProjectActions, ...StyleActions })(Export);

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
  body: {
    flex: 1,
    padding: wp(6),
    gap: hp(2),
    justifyContent: 'center'
  },
  title: {
    fontFamily: Black,
    fontSize: wp(7),
    color: colors.txtPrimary
  },
  sub: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary,
    lineHeight: wp(5)
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: wp(4.5),
    padding: wp(4),
    borderWidth: 1,
    borderColor: colors.border,
    gap: hp(1)
  },
  sectionLabel: {
    fontFamily: Bold,
    fontSize: wp(3.8),
    color: colors.txtPrimary
  },
  sectionHelp: {
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtSecondary,
    lineHeight: wp(4.6)
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2.5),
    marginTop: hp(0.5)
  },
  chip: {
    paddingVertical: hp(1),
    paddingHorizontal: wp(4),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    minWidth: wp(13),
    alignItems: 'center'
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    fontFamily: Bold,
    fontSize: wp(3.6),
    color: colors.txtSecondary
  },
  chipTextActive: {
    color: colors.white
  },
  stage: {
    flexDirection: 'row',
    gap: wp(2.5),
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: wp(3.5),
    padding: wp(4),
    borderWidth: 1,
    borderColor: colors.border
  },
  stageText: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary,
    flex: 1
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
    borderWidth: 1,
    paddingVertical: hp(1),
    paddingHorizontal: wp(3),
    alignSelf: 'flex-start',
    borderRadius: 999
  },
  doneText: {
    fontFamily: Bold,
    fontSize: wp(3.6),
    color: colors.success
  }
});
