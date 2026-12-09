import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { Button, Icon } from '@components/common';
import colors from '@colors';
import { Black, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Record({ navigation }) {
  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [micPerm, requestMicPerm] = useMicrophonePermissions();
  const cameraRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [facing, setFacing] = useState('back');

  useEffect(() => {
    if (!camPerm?.granted) requestCamPerm();
    if (!micPerm?.granted) requestMicPerm();
  }, []);

  if (!camPerm || !micPerm) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.helper}>Requesting permissions…</Text>
      </SafeAreaView>
    );
  }

  if (!camPerm.granted || !micPerm.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.permWrap}>
          <Text style={styles.permTitle}>Camera & microphone needed</Text>
          <Text style={styles.permBody}>
            Captrix needs camera and microphone access to record video and audio for caption
            generation.
          </Text>
          <Button
            label="Grant access"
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
      const video = await cameraRef.current.recordAsync({ maxDuration: 60 * 5 });
      setRecording(false);
      if (video?.uri) navigation.replace('CaptionRange', { videoUri: video.uri });
    } catch (e) {
      setRecording(false);
      Alert.alert('Recording failed', e.message || 'Try again.');
    }
  };

  return (
    <View style={styles.root}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} mode="video" />
      <SafeAreaView style={styles.overlay} edges={['bottom']}>
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
            style={styles.flipBtn}
            hitSlop={8}
          >
            <Icon name="camera-reverse-outline" size={wp(6.5)} color={colors.white} />
          </Pressable>
          <Pressable
            onPress={recording ? () => cameraRef.current?.stopRecording() : onRecord}
            style={[styles.shutter, recording && styles.shutterActive]}
          >
            <View style={[styles.shutterInner, recording && styles.shutterInnerActive]} />
          </Pressable>
          <View style={{ width: wp(13) }} />
        </View>
      </SafeAreaView>
    </View>
  );
}

export default Record;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.black
  },
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: hp(2.4)
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(8)
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center'
  },
  shutterActive: {
    borderColor: colors.danger
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.danger
  },
  shutterInnerActive: {
    width: 28,
    height: 28,
    borderRadius: 4
  },
  flipBtn: {
    width: wp(13),
    height: wp(13),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 999
  },
  helper: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    padding: wp(5)
  },
  permWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: wp(5)
  },
  permTitle: {
    color: colors.txtPrimary,
    fontFamily: Black,
    fontSize: wp(6)
  },
  permBody: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    marginTop: hp(1),
    marginBottom: hp(2.4),
    lineHeight: wp(5.6)
  }
});
