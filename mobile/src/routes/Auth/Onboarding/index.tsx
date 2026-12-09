import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Aurora, BrandMark, Button } from '@components/common';
import colors from '@colors';
import { Black, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Onboarding({ navigation }) {
  return (
    <SafeAreaView style={styles.safe}>
      <Aurora />
      <View style={styles.hero}>
        <BrandMark size={wp(22)} />
        <Text style={styles.logo}>Captrix</Text>
        <Text style={styles.tagline}>
          Auto-captions for creators. Record, caption, share — all on-device.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label="Create account" onPress={() => navigation.navigate('SignUp')} />
        <Button
          label="I already have an account"
          variant="ghost"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </SafeAreaView>
  );
}

export default Onboarding;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: wp(6),
    justifyContent: 'space-between',
    paddingVertical: hp(5)
  },
  hero: {
    alignItems: 'center',
    marginTop: hp(10),
    gap: hp(2)
  },
  logo: {
    fontFamily: Black,
    fontSize: wp(12),
    color: colors.txtPrimary,
    marginTop: hp(1)
  },
  tagline: {
    fontFamily: Regular,
    fontSize: wp(4),
    color: colors.txtSecondary,
    textAlign: 'center',
    lineHeight: wp(5.8),
    paddingHorizontal: wp(4)
  },
  actions: {
    gap: hp(1.4)
  }
});
