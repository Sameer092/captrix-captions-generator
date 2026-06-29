import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts, gradients, radius, shadow } from '@/config/theme';

type Props = { size?: number };

/** Gradient app badge used on the auth + profile screens. */
export default function BrandMark({ size = 64 }: Props) {
  return (
    <LinearGradient
      colors={gradients.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.badge,
        shadow.glow,
        { width: size, height: size, borderRadius: size * 0.32 },
      ]}
    >
      <View style={styles.inner}>
        <Text style={[styles.glyph, { fontSize: size * 0.5 }]}>C</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
  inner: { alignItems: 'center', justifyContent: 'center' },
  glyph: {
    color: '#fff',
    fontFamily: fonts.display,
    marginTop: -2,
  },
});
