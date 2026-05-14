import React, { useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius, spacing } from '@/config/theme';

type Props = {
  /** total duration in milliseconds */
  durationMs: number;
  /** current start value (ms) */
  startMs: number;
  /** current end value (ms) */
  endMs: number;
  /** minimum window size */
  minWindowMs?: number;
  onChange: (startMs: number, endMs: number) => void;
};

const HANDLE_W = 22;
const TRACK_H = 40;

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

/**
 * Two-handle range slider built with the built-in PanResponder — no extra
 * native deps. Tap the track to extend the nearest handle; drag handles
 * for fine control.
 */
export default function RangeSlider({
  durationMs,
  startMs,
  endMs,
  minWindowMs = 500,
  onChange,
}: Props) {
  const [trackW, setTrackW] = useState(1);

  const startRef = useRef(startMs);
  const endRef = useRef(endMs);
  startRef.current = startMs;
  endRef.current = endMs;

  const usableW = Math.max(1, trackW - HANDLE_W * 2);
  const msToPx = (ms: number) => (ms / Math.max(1, durationMs)) * usableW;
  const pxToMs = (px: number) =>
    Math.round((px / Math.max(1, usableW)) * Math.max(1, durationMs));

  const onLayoutTrack = (e: LayoutChangeEvent) => {
    setTrackW(e.nativeEvent.layout.width);
  };

  const startResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_e, g) => {
          const newPx = msToPx(startRef.current) + g.dx;
          const ms = Math.min(
            endRef.current - minWindowMs,
            Math.max(0, pxToMs(newPx))
          );
          onChange(ms, endRef.current);
        },
      }),
    // We intentionally rebuild the responder when geometry changes so the
    // closures use up-to-date values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [usableW, durationMs, minWindowMs]
  );

  const endResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_e, g) => {
          const newPx = msToPx(endRef.current) + g.dx;
          const ms = Math.max(
            startRef.current + minWindowMs,
            Math.min(durationMs, pxToMs(newPx))
          );
          onChange(startRef.current, ms);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [usableW, durationMs, minWindowMs]
  );

  const onTrackPress = (e: GestureResponderEvent) => {
    const x = e.nativeEvent.locationX - HANDLE_W;
    const ms = Math.max(0, Math.min(durationMs, pxToMs(x)));
    // Snap to whichever handle is closer.
    const distStart = Math.abs(ms - startMs);
    const distEnd = Math.abs(ms - endMs);
    if (distStart < distEnd) {
      onChange(Math.min(ms, endMs - minWindowMs), endMs);
    } else {
      onChange(startMs, Math.max(ms, startMs + minWindowMs));
    }
  };

  const startX = msToPx(startMs);
  const endX = msToPx(endMs);

  return (
    <View>
      <View style={styles.times}>
        <Text style={styles.time}>{fmt(startMs)}</Text>
        <Text style={styles.timeMuted}>
          window {fmt(endMs - startMs)} / {fmt(durationMs)}
        </Text>
        <Text style={styles.time}>{fmt(endMs)}</Text>
      </View>

      <View
        style={styles.track}
        onLayout={onLayoutTrack}
        onStartShouldSetResponder={() => true}
        onResponderRelease={onTrackPress}
      >
        <View style={styles.trackBase} />
        <View
          style={[
            styles.trackActive,
            { left: HANDLE_W + startX, width: Math.max(0, endX - startX) },
          ]}
        />
        <View
          {...startResponder.panHandlers}
          style={[styles.handle, { left: startX }]}
        >
          <View style={styles.handleNotch} />
        </View>
        <View
          {...endResponder.panHandlers}
          style={[styles.handle, { left: HANDLE_W + endX }]}
        >
          <View style={styles.handleNotch} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  time: { color: colors.text, fontWeight: '700', fontSize: 13 },
  timeMuted: { color: colors.textMuted, fontSize: 11 },
  track: {
    height: TRACK_H,
    justifyContent: 'center',
  },
  trackBase: {
    position: 'absolute',
    left: HANDLE_W,
    right: HANDLE_W,
    top: TRACK_H / 2 - 3,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  trackActive: {
    position: 'absolute',
    top: TRACK_H / 2 - 3,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  handle: {
    position: 'absolute',
    width: HANDLE_W,
    height: TRACK_H,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleNotch: {
    width: 2,
    height: 14,
    backgroundColor: '#fff',
    borderRadius: 1,
  },
});
