import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Aurora, Button, Icon } from '@components/common';
import colors from '@colors';
import { Black, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Upload({ navigation }) {
  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access to import a video.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 1,
    });
    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (asset?.uri) navigation.replace('CaptionRange', { videoUri: asset.uri });
  };

  useEffect(() => {
    pick();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <Aurora />
      <View style={styles.body}>
        <View style={styles.iconBadge}>
          <Icon name="images-outline" size={wp(7.5)} color={colors.accent} />
        </View>
        <Text style={styles.title}>Pick a video</Text>
        <Text style={styles.sub}>
          MP4 and MOV are supported. We'll keep the original quality through export.
        </Text>
        <View style={{ height: hp(1) }} />
        <Button label="Choose from gallery" icon="images-outline" onPress={pick} />
      </View>
    </SafeAreaView>
  );
}

export default Upload;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: wp(6),
    gap: hp(1)
  },
  iconBadge: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(4.5),
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1)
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
    lineHeight: wp(5.2)
  }
});
