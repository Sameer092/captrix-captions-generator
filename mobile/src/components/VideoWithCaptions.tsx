import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  PanResponder,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';

import CaptionOverlay from '@/components/CaptionOverlay';
import { colors, radius, spacing } from '@/config/theme';
import type { CaptionSegment } from '@/types';

type Props = {
  uri: string;
  segments: CaptionSegment[];
  onPositionMs?: (ms: number) => void;
  onDurationMs?: (ms: number) => void;
  draggable?: boolean;
  style?: ViewStyle;
};

const fmtMs = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

/**
 * Inline video preview + custom fullscreen modal that keeps the caption
 * overlay attached. We DO NOT use expo-av's native controls because:
 *   1. its native fullscreen button detaches the video into a native
 *      view that React Native overlays can't follow
 *   2. its forward/back buttons stomp on our auto-rewind-on-finish logic
 *
 * Instead we draw our own minimal bar: tap video to play/pause, scrubber
 * at the bottom, fullscreen toggle in the corner.
 */
export default function VideoWithCaptions({
  uri,
  segments,
  onPositionMs,
  onDurationMs,
  draggable,
  style,
}: Props) {
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const inlineRef = useRef<Video>(null);
  const modalRef = useRef<Video>(null);

  const activeRef = () => (fullscreen ? modalRef : inlineRef);

  // Status updates from BOTH Videos arrive at this handler. We ignore
  // updates from the inactive one so positionMs only tracks whichever
  // Video the user is currently watching.
  const handleStatus =
    (whichRef: React.RefObject<Video>) => (s: AVPlaybackStatus) => {
      if (!s.isLoaded) return;
      const isActive =
        (fullscreen && whichRef === modalRef) ||
        (!fullscreen && whichRef === inlineRef);
      if (!isActive) return;
      setPositionMs(s.positionMillis ?? 0);
      if (s.durationMillis && s.durationMillis !== durationMs) {
        setDurationMs(s.durationMillis);
        onDurationMs?.(s.durationMillis);
      }
      setPlaying(!!s.isPlaying);
      onPositionMs?.(s.positionMillis ?? 0);
      if (s.didJustFinish && !s.isLooping) {
        whichRef.current
          ?.setStatusAsync({ positionMillis: 0, shouldPlay: false })
          .catch(() => {});
      }
    };

  // Coordinate playback when toggling fullscreen: pause the one we're
  // leaving, start the one we're entering at the same playhead. The
  // 120 ms delay gives the Modal time to mount + the Video to bind to
  // its ref before we send commands.
  useEffect(() => {
    const t = setTimeout(() => {
      if (fullscreen) {
        inlineRef.current?.pauseAsync().catch(() => {});
        modalRef.current
          ?.setStatusAsync({
            positionMillis: positionMs,
            shouldPlay: true,
          })
          .catch(() => {});
      } else {
        modalRef.current?.pauseAsync().catch(() => {});
        inlineRef.current
          ?.setStatusAsync({
            positionMillis: positionMs,
            shouldPlay: false,
          })
          .catch(() => {});
      }
    }, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullscreen]);

  const togglePlay = () => {
    const ref = activeRef().current;
    if (!ref) return;
    if (isPlaying) ref.pauseAsync().catch(() => {});
    else ref.playAsync().catch(() => {});
  };

  return (
    <>
      <View style={[styles.inlineWrap, style]}>
        <Video
          ref={inlineRef}
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          // No native controls — our own custom bar prevents the broken
          // native fullscreen flow from being reachable.
          useNativeControls={false}
          resizeMode={ResizeMode.CONTAIN}
          onPlaybackStatusUpdate={handleStatus(inlineRef)}
          shouldPlay
        />
        {!fullscreen && (
          <CaptionOverlay
            segments={segments}
            positionMs={positionMs}
            draggable={draggable}
          />
        )}
        <CustomControls
          isPlaying={isPlaying}
          positionMs={positionMs}
          durationMs={durationMs}
          onTogglePlay={togglePlay}
          onSeekMs={(ms) =>
            activeRef()
              .current?.setStatusAsync({ positionMillis: ms })
              .catch(() => {})
          }
          onFullscreen={() => setFullscreen(true)}
          showFullscreenBtn={!fullscreen}
        />
      </View>

      <Modal
        visible={fullscreen}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setFullscreen(false)}
      >
        <StatusBar hidden />
        <View style={styles.modalRoot}>
          <Video
            ref={modalRef}
            source={{ uri }}
            style={StyleSheet.absoluteFill}
            useNativeControls={false}
            resizeMode={ResizeMode.CONTAIN}
            onPlaybackStatusUpdate={handleStatus(modalRef)}
            shouldPlay={false}
          />
          <CaptionOverlay segments={segments} positionMs={positionMs} />
          <CustomControls
            isPlaying={isPlaying}
            positionMs={positionMs}
            durationMs={durationMs}
            onTogglePlay={togglePlay}
            onSeekMs={(ms) =>
              modalRef.current
                ?.setStatusAsync({ positionMillis: ms })
                .catch(() => {})
            }
            onClose={() => setFullscreen(false)}
            showFullscreenBtn={false}
          />
        </View>
      </Modal>
    </>
  );
}

function CustomControls({
  isPlaying,
  positionMs,
  durationMs,
  onTogglePlay,
  onSeekMs,
  onFullscreen,
  onClose,
  showFullscreenBtn,
}: {
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  onTogglePlay: () => void;
  onSeekMs: (ms: number) => void;
  onFullscreen?: () => void;
  onClose?: () => void;
  showFullscreenBtn: boolean;
}) {
  const [trackW, setTrackW] = useState(1);
  const onLayout = (e: any) =>
    setTrackW(e.nativeEvent.layout.width);

  const pct = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;

  // Drag the scrubber thumb.
  const seekResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (e) => {
        const x = Math.max(0, Math.min(trackW, e.nativeEvent.locationX));
        if (durationMs > 0) onSeekMs((x / trackW) * durationMs);
      },
      onPanResponderRelease: (e) => {
        const x = Math.max(0, Math.min(trackW, e.nativeEvent.locationX));
        if (durationMs > 0) onSeekMs((x / trackW) * durationMs);
      },
    })
  ).current;

  return (
    <>
      {/* Tap-to-toggle play/pause overlay covering the video area. */}
      <Pressable onPress={onTogglePlay} style={styles.tapTarget}>
        {!isPlaying && (
          <View style={styles.playBubble}>
            <Text style={styles.playGlyph}>▶</Text>
          </View>
        )}
      </Pressable>

      {/* Bottom scrubber + time labels. */}
      <View style={styles.bottomBar} pointerEvents="box-none">
        <Text style={styles.time}>{fmtMs(positionMs)}</Text>
        <View
          style={styles.track}
          onLayout={onLayout}
          {...seekResponder.panHandlers}
        >
          <View style={styles.trackBase} />
          <View style={[styles.trackFill, { width: pct * trackW }]} />
          <View style={[styles.thumb, { left: pct * trackW - 8 }]} />
        </View>
        <Text style={styles.time}>{fmtMs(durationMs)}</Text>
      </View>

      {showFullscreenBtn && onFullscreen && (
        <Pressable onPress={onFullscreen} style={styles.cornerBtn} hitSlop={8}>
          <Text style={styles.cornerBtnText}>⤢</Text>
        </Pressable>
      )}
      {onClose && (
        <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={12}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  inlineWrap: {
    backgroundColor: '#000',
    overflow: 'hidden',
    position: 'relative',
  },
  modalRoot: { flex: 1, backgroundColor: '#000' },
  tapTarget: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBubble: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playGlyph: { color: '#fff', fontSize: 24, marginLeft: 4 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 8,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  time: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 3,
  },
  track: {
    flex: 1,
    height: 24,
    justifyContent: 'center',
  },
  trackBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.primary,
  },
  thumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  cornerBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cornerBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  closeBtn: {
    position: 'absolute',
    top: 40,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
});
