import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import AuroraBackground from '@/components/ui/AuroraBackground';
import Icon from '@/components/ui/Icon';
import { colors, fonts, radius, spacing } from '@/config/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Upload'>;

export default function UploadScreen() {
  const nav = useNavigation<Nav>();

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission needed',
        'Please allow photo library access to import a video.'
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 1,
    });
    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (asset?.uri) {
      // Route through CaptionRangeScreen so the user can pick a
      // sub-range of the video to transcribe (skip silent intro, etc.).
      nav.replace('CaptionRange', { videoUri: asset.uri });
    }
  };

  // auto-trigger on mount for nicer UX
  useEffect(() => {
    pick();
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <AuroraBackground />
      <View style={styles.body}>
        <View style={styles.iconBadge}>
          <Icon name="images-outline" size={30} color={colors.accent} />
        </View>
        <Text style={styles.title}>Pick a video</Text>
        <Text style={styles.sub}>
          MP4 and MOV are supported. We’ll keep the original quality through
          export.
        </Text>
        <View style={{ height: spacing.sm }} />
        <Button
          title="Choose from gallery"
          icon="images-outline"
          onPress={pick}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  iconBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.accent + '1F',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 28 },
  sub: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
});
