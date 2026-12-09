import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { connect } from 'react-redux';
import { Aurora, Button, Icon } from '@components/common';
import colors from '@colors';
import { Black, Regular } from '@fonts';
import { wp, hp, newId } from '@utils/utilities';
import * as ProjectActions from '@store/Project/actions';
import { saveProject, warnIfNotSynced } from '@store/Project/api';

function Processing({ navigation, route, user, transcribe, setProject }) {
  const { videoUri, captionStartMs = 0, captionEndMs = 0 } = route.params;
  const [stage, setStage] = useState('Preparing audio…');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!user) throw new Error('You must be signed in.');
        const windowed = captionStartMs > 0 || captionEndMs > 0;
        setStage(
          windowed
            ? `Transcribing ${Math.round((captionEndMs - captionStartMs) / 1000)}s window…`
            : 'Sending video to local Whisper server…',
        );
        const { language, segments, words } = await transcribe(videoUri, {
          captionStartMs,
          captionEndMs,
        });
        if (cancelled) return;
        setStage('Saving project…');
        if (segments.length === 0) {
          throw new Error('No speech was found in this video. Try a different clip or range.');
        }
        const timed = words.length > 0 ? words : segments;
        const durationMs = timed.reduce((max, item) => Math.max(max, item.endMs), 0);
        const project = {
          id: newId('proj'),
          ownerUid: user.uid,
          title: `Video ${new Date().toLocaleString()}`,
          videoUri,
          durationMs,
          language,
          segments,
          words,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setProject(project);
        saveProject(project).then(warnIfNotSynced);
        navigation.replace('Editor');
      } catch (e) {
        if (!cancelled) setError(e.message || 'Something went wrong.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [videoUri]);

  if (error) {
    return (
      <SafeAreaView style={styles.safe}>
        <Aurora />
        <View style={styles.body}>
          <View style={[styles.badge, styles.badgeError]}>
            <Icon name="alert-circle-outline" size={wp(8)} color={colors.danger} />
          </View>
          <Text style={styles.title}>Couldn't generate captions</Text>
          <Text style={styles.error}>{error}</Text>
          <Text style={styles.helper}>
            Make sure the local backend is running and your phone can reach it. On a physical
            device, set EXPO_PUBLIC_BACKEND_URL to your Mac's LAN IP.
          </Text>
          <View style={{ height: hp(1) }} />
          <Button label="Back" icon="arrow-back" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Aurora />
      <View style={styles.body}>
        <View style={styles.badge}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
        <Text style={styles.title}>Generating captions</Text>
        <Text style={styles.stage}>{stage}</Text>
        <Text style={styles.helper}>
          We extract audio and run Whisper locally on your Mac. Time depends on video length and the
          model size.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  user: state.Auth.auth.get('user'),
});

export default connect(connectState, { ...ProjectActions })(Processing);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  body: {
    flex: 1,
    padding: wp(6),
    justifyContent: 'center',
    alignItems: 'center',
    gap: hp(2)
  },
  badge: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgeError: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger
  },
  title: {
    fontFamily: Black,
    fontSize: wp(5.6),
    color: colors.txtPrimary,
    textAlign: 'center'
  },
  stage: {
    fontFamily: Regular,
    fontSize: wp(3.8),
    color: colors.txtSecondary,
    textAlign: 'center'
  },
  error: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.danger,
    textAlign: 'center'
  },
  helper: {
    fontFamily: Regular,
    fontSize: wp(3.4),
    color: colors.txtTertiary,
    textAlign: 'center',
    paddingHorizontal: wp(4),
    lineHeight: wp(5)
  }
});
