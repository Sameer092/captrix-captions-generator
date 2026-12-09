import React from 'react';
import { View } from 'react-native';

function Glow({ size, color, intensity = 1, style }) {
  const rings = 7;
  return (
    <View pointerEvents="none" style={[{ width: size, height: size }, style]}>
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

export default Glow;
