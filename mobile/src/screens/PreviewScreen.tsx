import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import CaptionOverlay from '@/components/CaptionOverlay';
import { colors, radius, spacing } from '@/config/theme';
import { useProjectStore } from '@/store/projectStore';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Preview'>;

export default function PreviewScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const videoRef = useRef<Video>(null);
  const [positionMs, setPositionMs] = useState(0);

  if (!project) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  const onStatus = (s: AVPlaybackStatus) => {
    if (s.isLoaded) {
      setPositionMs(s.positionMillis ?? 0);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <View style={styles.videoWrap}>
        <Video
          ref={videoRef}
          source={{ uri: project.videoUri }}
          style={styles.video}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
          onPlaybackStatusUpdate={onStatus}
          shouldPlay
        />
        <CaptionOverlay segments={project.segments} positionMs={positionMs} />
      </View>

      <View style={styles.actions}>
        <Button title="Looks good — export" onPress={() => nav.navigate('Export')} />
        <Button
          title="Back to editor"
          variant="secondary"
          onPress={() => nav.goBack()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.textMuted, padding: spacing.lg },
  videoWrap: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: radius.lg,
    margin: spacing.md,
    overflow: 'hidden',
  },
  video: { flex: 1 },
  actions: { padding: spacing.md, gap: spacing.sm },
});
