import React from 'react';
import { View, ViewStyle } from 'react-native';

type Props = {
  /** Diameter of the glow in px. */
  size: number;
  /** Base color of the glow. */
  color: string;
  /** Overall intensity (0–1). */
  intensity?: number;
  style?: ViewStyle;
};

/**
 * A soft radial glow faked with stacked concentric circles, since we don't
 * pull in a blur dependency. The center reads as the brightest point and the
 * color falls off toward the edges — enough to give screens an "aurora"
 * backdrop without any native blur.
 */
export default function Glow({ size, color, intensity = 1, style }: Props) {
  const rings = 7;
  return (
    <View
      pointerEvents="none"
      style={[{ width: size, height: size }, style]}
    >
      {Array.from({ length: rings }).map((_, i) => {
        const t = (i + 1) / rings;
        const s = size * t;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: (size - s) / 2,
              top: (size - s) / 2,
              width: s,
              height: s,
              borderRadius: s / 2,
              backgroundColor: color,
              opacity: 0.07 * intensity,
            }}
          />
        );
      })}
    </View>
  );
}
