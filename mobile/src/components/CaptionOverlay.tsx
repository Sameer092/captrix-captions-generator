import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { spacing } from '@/config/theme';
import { FONT_SIZE_PX, previewFontFamily } from '@/config/captionPresets';
import { useStyleStore } from '@/store/styleStore';
import type { CaptionSegment, CaptionStyle } from '@/types';

type Props = {
  segments: CaptionSegment[];
  /** current playback time, in milliseconds */
  positionMs: number;
  /**
   * When true, the caption can be dragged to any X/Y on the video. The
   * dragged position is saved into the style store as `customPosition`
   * (% of frame), which the backend converts to ASS \pos.
   */
  draggable?: boolean;
};

/**
 * Active-caption overlay. Mirrors the backend ASS render: chosen preset
 * colours, the per-word spring animation on the newest word, and (when
 * `draggable` is true) PanResponder-based drag to set a custom position.
 */
export default function CaptionOverlay({
  segments,
  positionMs,
  draggable,
}: Props) {
  const style = useStyleStore((s) => s.style);
  const patchStyle = useStyleStore((s) => s.patchStyle);

  const active = useMemo(
    () =>
      segments.find(
        (s) => positionMs >= s.startMs && positionMs <= s.endMs
      ) ?? null,
    [segments, positionMs]
  );

  const [container, setContainer] = useState({ w: 1, h: 1 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setContainer({ w: width, h: height });
  };

  // Drag origin tracked as % of the container so it survives rotations
  // and matches what the backend expects (xPct / yPct in 0..1).
  const customPos = style.customPosition;
  const dragXPct = useRef(customPos?.xPct ?? 0.5);
  const dragYPct = useRef(customPos?.yPct ?? 0.85);
  if (customPos) {
    dragXPct.current = customPos.xPct;
    dragYPct.current = customPos.yPct;
  }

  // Captured at the start of each gesture. Without this we'd add the
  // gesture's cumulative dx to a position that's ALSO updating each move
  // (because patchStyle updates dragXPct.current via the ref above), so
  // every frame the caption would jump 2× the actual finger movement —
  // making the drag feel uncontrollably fast.
  const grantStart = useRef({ x: 0, y: 0 });

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!draggable,
        onMoveShouldSetPanResponder: () => !!draggable,
        onPanResponderGrant: () => {
          if (container.w < 2 || container.h < 2) return;
          grantStart.current = {
            x: (dragXPct.current ?? 0.5) * container.w,
            y: (dragYPct.current ?? 0.85) * container.h,
          };
        },
        onPanResponderMove: (_e, g) => {
          if (!draggable || container.w < 2 || container.h < 2) return;
          const newX = Math.max(
            0,
            Math.min(container.w, grantStart.current.x + g.dx)
          );
          const newY = Math.max(
            0,
            Math.min(container.h, grantStart.current.y + g.dy)
          );
          patchStyle({
            customPosition: {
              xPct: newX / container.w,
              yPct: newY / container.h,
            },
          });
        },
      }),
    [draggable, container.w, container.h, patchStyle]
  );

  return (
    <View
      pointerEvents={draggable ? 'box-none' : 'none'}
      onLayout={onLayout}
      style={StyleSheet.absoluteFill}
    >
      {active && (
        <View
          {...(draggable ? panResponder.panHandlers : {})}
          style={positionWrapper(style, container)}
        >
          <View style={style.showBox ? boxStyle : undefined}>
            {Array.isArray(active.visibleWords) &&
            active.visibleWords.length > 0 ? (
              <RollingText
                key={active.id}
                words={active.visibleWords}
                newestIdx={
                  active.newestIdx ?? active.visibleWords.length - 1
                }
                style={style}
              />
            ) : (
              <Text style={[wordStyle(style), { color: style.baseColor }]}>
                {active.text}
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

function RollingText({
  words,
  newestIdx,
  style,
}: {
  words: string[];
  newestIdx: number;
  style: CaptionStyle;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Reset all animated values, then play a sequence based on the chosen
    // animation. Each one mirrors the equivalent ASS \\t() chain emitted
    // by backend/src/utils/styles.js animationOverride().
    rotate.setValue(0);
    opacity.setValue(0);
    const ease = Easing.out(Easing.quad);
    let scaleAnim: Animated.CompositeAnimation;
    let opacityDur = 55;
    switch (style.animation) {
      case 'bounce':
        scale.setValue(0.6);
        scaleAnim = Animated.sequence([
          Animated.timing(scale, { toValue: 1.3,  duration: 55,  easing: ease, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.95, duration: 35,  easing: ease, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.0,  duration: 50,  easing: ease, useNativeDriver: true }),
        ]);
        break;
      case 'punch':
        scale.setValue(1.6);
        scaleAnim = Animated.timing(scale, {
          toValue: 1, duration: 120, easing: ease, useNativeDriver: true,
        });
        opacityDur = 40;
        break;
      case 'fade':
        scale.setValue(1);
        scaleAnim = Animated.delay(0);
        opacityDur = 180;
        break;
      case 'glow':
        // RN can't blur, but we can fake the "lit up" feel with a slight
        // overshoot scale + slower opacity ramp.
        scale.setValue(1.05);
        scaleAnim = Animated.timing(scale, {
          toValue: 1, duration: 200, easing: ease, useNativeDriver: true,
        });
        opacityDur = 200;
        break;
      case 'rotate':
        scale.setValue(0.8);
        rotate.setValue(-18);
        scaleAnim = Animated.parallel([
          Animated.timing(scale,  { toValue: 1, duration: 150, easing: ease, useNativeDriver: true }),
          Animated.timing(rotate, { toValue: 0, duration: 150, easing: ease, useNativeDriver: true }),
        ]);
        opacityDur = 150;
        break;
      case 'shake':
        scale.setValue(1);
        rotate.setValue(0);
        scaleAnim = Animated.sequence([
          Animated.timing(rotate, { toValue: -6, duration: 80,  easing: ease, useNativeDriver: true }),
          Animated.timing(rotate, { toValue:  6, duration: 80,  easing: ease, useNativeDriver: true }),
          Animated.timing(rotate, { toValue: -4, duration: 80,  easing: ease, useNativeDriver: true }),
          Animated.timing(rotate, { toValue:  0, duration: 80,  easing: ease, useNativeDriver: true }),
        ]);
        opacityDur = 40;
        break;
      case 'wave':
        scale.setValue(1);
        // Use Y-axis scale via transform.scaleY through the same `scale` —
        // approximate the ASS \fscy bobbing effect.
        scaleAnim = Animated.sequence([
          Animated.timing(scale, { toValue: 1.15, duration: 80,  easing: ease, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.95, duration: 80,  easing: ease, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.0,  duration: 60,  easing: ease, useNativeDriver: true }),
        ]);
        opacityDur = 80;
        break;
      case 'rise':
        scale.setValue(0.05);
        scaleAnim = Animated.timing(scale, {
          toValue: 1, duration: 160, easing: ease, useNativeDriver: true,
        });
        opacityDur = 160;
        break;
      case 'pop':
      default:
        scale.setValue(0.75);
        scaleAnim = Animated.sequence([
          Animated.timing(scale, { toValue: 1.12, duration: 55, easing: ease, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.0,  duration: 85, easing: ease, useNativeDriver: true }),
        ]);
        break;
    }
    Animated.parallel([
      scaleAnim,
      Animated.timing(opacity, {
        toValue: 1, duration: opacityDur, easing: ease, useNativeDriver: true,
      }),
    ]).start();
  }, [words, newestIdx, opacity, scale, rotate, style.animation]);

  const ws = wordStyle(style);
  const rotateInterp = rotate.interpolate({
    inputRange: [-180, 180],
    outputRange: ['-180deg', '180deg'],
  });
  return (
    <View style={styles.row}>
      {words.map((w, i) => {
        if (i === newestIdx) {
          return (
            <Animated.Text
              key={`${i}-${w}`}
              style={[
                ws,
                {
                  color: style.highlightColor,
                  opacity,
                  transform: [{ scale }, { rotate: rotateInterp }],
                },
              ]}
            >
              {w}
            </Animated.Text>
          );
        }
        return (
          <Text key={`${i}-${w}`} style={[ws, { color: style.baseColor }]}>
            {w}
          </Text>
        );
      })}
    </View>
  );
}

const wordStyle = (style: CaptionStyle): any => ({
  fontSize: FONT_SIZE_PX[style.fontSize] ?? FONT_SIZE_PX.md,
  fontWeight: style.bold ? ('900' as const) : ('500' as const),
  fontStyle: style.italic ? ('italic' as const) : ('normal' as const),
  // Platform-safe font name for the in-app preview. The exported video
  // uses the original CaptionStyle.fontFamily through libass.
  fontFamily: previewFontFamily(style.fontFamily),
  textShadowColor: style.outlineColor,
  textShadowOffset: { width: 0, height: 0 },
  textShadowRadius: style.showBox ? 0 : 4,
});

const positionWrapper = (
  style: CaptionStyle,
  container: { w: number; h: number }
): ViewStyle => {
  // Drag-set custom position wins over the preset.
  if (style.customPosition) {
    const x = style.customPosition.xPct * container.w;
    const y = style.customPosition.yPct * container.h;
    return {
      position: 'absolute',
      left: x,
      top: y,
      transform: [{ translateX: -100 }, { translateY: -20 }],
      // 200-wide centred box around the anchor point — enough for typical
      // 2-3 word rolling text without forcing a hard width.
      width: 200,
      alignItems: 'center',
    };
  }
  const base: ViewStyle = {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  };
  if (style.position === 'top') return { ...base, top: spacing.xxl };
  if (style.position === 'middle')
    return { ...base, top: 0, bottom: 0, justifyContent: 'center' };
  return { ...base, bottom: spacing.xxl + spacing.lg };
};

const boxStyle: ViewStyle = {
  backgroundColor: 'rgba(0,0,0,0.65)',
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderRadius: 8,
  maxWidth: '94%',
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 8,
  },
});
