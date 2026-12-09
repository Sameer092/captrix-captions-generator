import React, { useEffect, useRef, useState } from 'react';
import { Modal, PanResponder, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import CaptionOverlay from '@components/CaptionOverlay';
import Icon from '@components/common/Icon';
import colors from '@colors';
import { Bold } from '@fonts';
import { wp, formatTime } from '@utils/utilities';

function VideoWithCaptions({ uri, segments, onPositionMs, onDurationMs, draggable, style }) {
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const inlineRef = useRef(null);
  const modalRef = useRef(null);

  const activeRef = () => (fullscreen ? modalRef : inlineRef);

  const handleStatus = (whichRef) => (s) => {
    if (!s.isLoaded) return;
    const isActive =
      (fullscreen && whichRef === modalRef) || (!fullscreen && whichRef === inlineRef);
    if (!isActive) return;
    setPositionMs(s.positionMillis ?? 0);
    if (s.durationMillis && s.durationMillis !== durationMs) {
      setDurationMs(s.durationMillis);
      onDurationMs?.(s.durationMillis);
    }
    setPlaying(!!s.isPlaying);
    onPositionMs?.(s.positionMillis ?? 0);
    if (s.didJustFinish && !s.isLooping) {
      whichRef.current?.setStatusAsync({ positionMillis: 0, shouldPlay: false }).catch(() => {});
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (fullscreen) {
        inlineRef.current?.pauseAsync().catch(() => {});
        modalRef.current
          ?.setStatusAsync({ positionMillis: positionMs, shouldPlay: true })
          .catch(() => {});
      } else {
        modalRef.current?.pauseAsync().catch(() => {});
        inlineRef.current
          ?.setStatusAsync({ positionMillis: positionMs, shouldPlay: false })
          .catch(() => {});
      }
    }, 120);
    return () => clearTimeout(t);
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
          useNativeControls={false}
          resizeMode={ResizeMode.CONTAIN}
          onPlaybackStatusUpdate={handleStatus(inlineRef)}
          shouldPlay
        />
        {!fullscreen && (
          <CaptionOverlay segments={segments} positionMs={positionMs} draggable={draggable} />
        )}
        <CustomControls
          isPlaying={isPlaying}
          positionMs={positionMs}
          durationMs={durationMs}
          onTogglePlay={togglePlay}
          onSeekMs={(ms) =>
            activeRef().current?.setStatusAsync({ positionMillis: ms }).catch(() => {})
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
              modalRef.current?.setStatusAsync({ positionMillis: ms }).catch(() => {})
            }
            onClose={() => setFullscreen(false)}
            showFullscreenBtn={false}
          />
        </View>
      </Modal>
    </>
  );
}

export default VideoWithCaptions;

function CustomControls({
  isPlaying,
  positionMs,
  durationMs,
  onTogglePlay,
  onSeekMs,
  onFullscreen,
  onClose,
  showFullscreenBtn,
}) {
  const [trackW, setTrackW] = useState(1);
  const pct = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;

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
    }),
  ).current;

  return (
    <>
      <Pressable onPress={onTogglePlay} style={styles.tapTarget}>
        {!isPlaying && (
          <View style={styles.playBubble}>
            <Icon name="play" size={28} color={colors.white} />
          </View>
        )}
      </Pressable>

      <View style={styles.bottomBar} pointerEvents="box-none">
        <Text style={styles.time}>{formatTime(positionMs)}</Text>
        <View style={styles.track} onLayout={(e) => setTrackW(e.nativeEvent.layout.width)} {...seekResponder.panHandlers}>
          <View style={styles.trackBase} />
          <View style={[styles.trackFill, { width: pct * trackW }]} />
          <View style={[styles.thumb, { left: pct * trackW - 8 }]} />
        </View>
        <Text style={styles.time}>{formatTime(durationMs)}</Text>
      </View>

      {showFullscreenBtn && onFullscreen && (
        <Pressable onPress={onFullscreen} style={styles.cornerBtn} hitSlop={8}>
          <Icon name="expand" size={18} color={colors.white} />
        </Pressable>
      )}
      {onClose && (
        <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={12}>
          <Icon name="close" size={22} color={colors.white} />
        </Pressable>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  inlineWrap: {
    backgroundColor: colors.black,
    overflow: 'hidden',
    position: 'relative'
  },
  modalRoot: {
    flex: 1,
    backgroundColor: colors.black
  },
  tapTarget: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center'
  },
  playBubble: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 8,
    paddingHorizontal: wp(4),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2)
  },
  time: {
    color: colors.white,
    fontFamily: Bold,
    fontSize: wp(2.8),
    minWidth: 36,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 3
  },
  track: {
    flex: 1,
    height: 24,
    justifyContent: 'center'
  },
  trackBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.35)'
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.primary
  },
  thumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primary
  },
  cornerBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeBtn: {
    position: 'absolute',
    top: 40,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  }
});
