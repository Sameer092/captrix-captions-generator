import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import Icon from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Record'>;

export default function RecordScreen() {
  const nav = useNavigation<Nav>();
  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [micPerm, requestMicPerm] = useMicrophonePermissions();
  const cameraRef = useRef<CameraView>(null);
  const [recording, setRecording] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('back');

  useEffect(() => {
    if (!camPerm?.granted) requestCamPerm();
    if (!micPerm?.granted) requestMicPerm();
  }, []);

  if (!camPerm || !micPerm) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.helper}>Requesting permissions…</Text>
      </SafeAreaView>
    );
  }

  if (!camPerm.granted || !micPerm.granted) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.permWrap}>
          <Text style={styles.permTitle}>Camera & microphone needed</Text>
          <Text style={styles.permBody}>
            Captrix needs camera and microphone access to record video and audio
            for caption generation.
          </Text>
          <Button
            title="Grant access"
            onPress={async () => {
              await requestCamPerm();
              await requestMicPerm();
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const onRecord = async () => {
    if (!cameraRef.current) return;
    try {
      setRecording(true);
      const video = await cameraRef.current.recordAsync({
        maxDuration: 60 * 5,
      });
      setRecording(false);
      if (video?.uri) {
        nav.replace('CaptionRange', { videoUri: video.uri });
      }
    } catch (e: any) {
      setRecording(false);
      Alert.alert('Recording failed', e?.message ?? 'Try again.');
    }
  };

  const onStop = () => {
    cameraRef.current?.stopRecording();
  };

  return (
    <View style={styles.root}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        mode="video"
      />
      <SafeAreaView style={styles.overlay} edges={['bottom']}>
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            style={styles.flipBtn}
            hitSlop={8}
          >
            <Icon name="camera-reverse-outline" size={26} color="#fff" />
          </Pressable>

          <Pressable
            onPress={recording ? onStop : onRecord}
            style={[styles.shutter, recording && styles.shutterActive]}
          >
            <View
              style={[
                styles.shutterInner,
                recording && styles.shutterInnerActive,
              ]}
            />
          </Pressable>

          <View style={{ width: 60 }} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: spacing.lg,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterActive: { borderColor: colors.danger },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.danger,
  },
  shutterInnerActive: {
    width: 28,
    height: 28,
    borderRadius: 4,
  },
  flipBtn: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: radius.pill,
  },
  helper: { color: colors.textMuted, fontFamily: fonts.body, padding: spacing.lg },
  permWrap: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  permTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 24 },
  permBody: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
});
