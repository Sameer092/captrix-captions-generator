import React from 'react';
import { StyleSheet, View } from 'react-native';
import colors from '@colors';
import Glow from '@components/common/Glow';

function Aurora() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Glow
        size={420}
        color={colors.primary}
        intensity={1.1}
        style={{ position: 'absolute', top: -160, left: -140 }}
      />
      <Glow
        size={360}
        color={colors.accent}
        intensity={0.9}
        style={{ position: 'absolute', bottom: -120, right: -120 }}
      />
    </View>
  );
}

export default Aurora;
