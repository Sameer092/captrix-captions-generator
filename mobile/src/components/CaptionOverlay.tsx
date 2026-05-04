import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/config/theme';
import type { CaptionSegment } from '@/types';

type Props = {
  segments: CaptionSegment[];
  /** current playback time, in milliseconds */
  positionMs: number;
};

export default function CaptionOverlay({ segments, positionMs }: Props) {
  const [active, setActive] = useState<CaptionSegment | null>(null);

  useEffect(() => {
    const found =
      segments.find(
        (s) => positionMs >= s.startMs && positionMs <= s.endMs
      ) ?? null;
    setActive(found);
  }, [segments, positionMs]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={styles.bubble}>
        <Text style={styles.text}>{active.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: spacing.xl,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  bubble: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    maxWidth: '92%',
  },
  text: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});
