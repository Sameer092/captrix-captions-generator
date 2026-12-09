import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import colors from '@colors';
import { Bold, Regular } from '@fonts';
import { wp, hp, formatTime } from '@utils/utilities';

const HANDLE_W = 22;
const TRACK_H = 40;

function RangeSlider({ durationMs, startMs, endMs, minWindowMs = 500, onChange }) {
  const [trackW, setTrackW] = useState(1);

  const startRef = useRef(startMs);
  const endRef = useRef(endMs);
  startRef.current = startMs;
  endRef.current = endMs;

  const usableW = Math.max(1, trackW - HANDLE_W * 2);
  const msToPx = (ms) => (ms / Math.max(1, durationMs)) * usableW;
  const pxToMs = (px) => Math.round((px / Math.max(1, usableW)) * Math.max(1, durationMs));

  const startResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_e, g) => {
          const newPx = msToPx(startRef.current) + g.dx;
          const ms = Math.min(endRef.current - minWindowMs, Math.max(0, pxToMs(newPx)));
          onChange(ms, endRef.current);
        },
      }),
    [usableW, durationMs, minWindowMs],
  );

  const endResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_e, g) => {
          const newPx = msToPx(endRef.current) + g.dx;
          const ms = Math.max(startRef.current + minWindowMs, Math.min(durationMs, pxToMs(newPx)));
          onChange(startRef.current, ms);
        },
      }),
    [usableW, durationMs, minWindowMs],
  );

  const onTrackPress = (e) => {
    const x = e.nativeEvent.locationX - HANDLE_W;
    const ms = Math.max(0, Math.min(durationMs, pxToMs(x)));
    const distStart = Math.abs(ms - startMs);
    const distEnd = Math.abs(ms - endMs);
    if (distStart < distEnd) onChange(Math.min(ms, endMs - minWindowMs), endMs);
    else onChange(startMs, Math.max(ms, startMs + minWindowMs));
  };

  const startX = msToPx(startMs);
  const endX = msToPx(endMs);

  return (
    <View>
      <View style={styles.times}>
        <Text style={styles.time}>{formatTime(startMs)}</Text>
        <Text style={styles.timeMuted}>
          window {formatTime(endMs - startMs)} / {formatTime(durationMs)}
        </Text>
        <Text style={styles.time}>{formatTime(endMs)}</Text>
      </View>

      <View
        style={styles.track}
        onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderRelease={onTrackPress}
      >
        <View style={styles.trackBase} />
        <View
          style={[styles.trackActive, { left: HANDLE_W + startX, width: Math.max(0, endX - startX) }]}
        />
        <View {...startResponder.panHandlers} style={[styles.handle, { left: startX }]}>
          <View style={styles.handleNotch} />
        </View>
        <View {...endResponder.panHandlers} style={[styles.handle, { left: HANDLE_W + endX }]}>
          <View style={styles.handleNotch} />
        </View>
      </View>
    </View>
  );
}

export default RangeSlider;

const styles = StyleSheet.create({
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(0.6)
  },
  time: {
    color: colors.txtPrimary,
    fontFamily: Bold,
    fontSize: wp(3.4)
  },
  timeMuted: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    fontSize: wp(3)
  },
  track: {
    height: TRACK_H,
    justifyContent: 'center'
  },
  trackBase: {
    position: 'absolute',
    left: HANDLE_W,
    right: HANDLE_W,
    top: TRACK_H / 2 - 3,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border
  },
  trackActive: {
    position: 'absolute',
    top: TRACK_H / 2 - 3,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary
  },
  handle: {
    position: 'absolute',
    width: HANDLE_W,
    height: TRACK_H,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  handleNotch: {
    width: 2,
    height: 14,
    backgroundColor: colors.white,
    borderRadius: 1
  }
});
