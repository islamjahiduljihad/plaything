/* eslint-disable react-native/no-inline-styles */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StatusBar, TouchableOpacity } from 'react-native';
import Video, {
  OnLoadData,
  OnProgressData,
  VideoRef,
} from 'react-native-video';
import Orientation from 'react-native-orientation-locker';
import { VolumeManager } from 'react-native-volume-manager';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Check } from 'lucide-react-native';
import { RootStackParamList } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { GestureOverlay } from '../components/player/GestureOverlay';
import { PlayerControls } from '../components/player/PlayerControls';
import { RoundedModal } from '../components/common/RoundedModal';

type PlayerRouteProp = RouteProp<RootStackParamList, 'Player'>;

const SPEED_LIST = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

export const PlayerScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<PlayerRouteProp>();
  const { video: initialVideo, playlist = [initialVideo] } = route.params;

  const { watchProgress, updateWatchProgress } = useVideoStore();
  const {
    autoPlayNext,
    rememberPlaybackPosition,
    doubleTapSeekSeconds,
    defaultPlaybackSpeed,
    gestureBrightnessEnabled,
    gestureVolumeEnabled,
  } = useSettingsStore();

  const videoRef = useRef<VideoRef>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const idx = playlist.findIndex(v => v.id === initialVideo.id);
    return idx >= 0 ? idx : 0;
  });

  const currentVideo = playlist[currentIndex] || initialVideo;

  const [isPlaying, setIsPlaying] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const [playbackRate, setPlaybackRate] = useState(defaultPlaybackSpeed);
  const [resizeMode, setResizeMode] = useState<'contain' | 'cover' | 'stretch'>(
    'contain',
  );
  const [brightness, setBrightness] = useState(1.0);
  const [volume, setVolume] = useState(0.7);
  const [speedModalOpen, setSpeedModalOpen] = useState(false);

  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3500);
  }, []);

  useEffect(() => {
    StatusBar.setHidden(true, 'fade');

    try {
      VolumeManager?.showNativeVolumeUI?.({ enabled: false });
      VolumeManager?.getVolume?.()
        .then(res => {
          if (typeof res?.volume === 'number') {
            setVolume(res.volume);
          }
        })
        .catch(() => {});
    } catch {}

    resetHideTimer();

    return () => {
      StatusBar.setHidden(false, 'fade');
      try {
        VolumeManager?.showNativeVolumeUI?.({ enabled: true });
        Orientation?.lockToPortrait?.();
      } catch {}
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [resetHideTimer]);

  const handleLoad = (data: OnLoadData) => {
    setDuration(data.duration);
    setIsBuffering(false);

    if (rememberPlaybackPosition) {
      const saved = watchProgress[currentVideo.id];
      if (saved && saved.position > 3 && saved.position < data.duration - 5) {
        videoRef.current?.seek(saved.position);
        setCurrentTime(saved.position);
      }
    }
  };

  const handleProgress = (data: OnProgressData) => {
    if (!isSeeking) {
      setCurrentTime(data.currentTime);
    }
    if (duration > 0) {
      updateWatchProgress(currentVideo.id, data.currentTime, duration);
    }
  };

  const handleEnd = () => {
    updateWatchProgress(currentVideo.id, duration, duration);
    if (autoPlayNext && currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setControlsVisible(true);
    }
  };

  const handleToggleControls = useCallback(() => {
    setControlsVisible(prev => {
      const next = !prev;
      if (next) resetHideTimer();
      return next;
    });
  }, [resetHideTimer]);

  const handleSeek = (time: number) => {
    const clamped = Math.min(Math.max(0, time), duration);
    videoRef.current?.seek(clamped);
    setCurrentTime(clamped);
    setIsSeeking(false);
    resetHideTimer();
  };

  const handleSeekDelta = useCallback(
    (delta: number) => {
      const target = Math.min(Math.max(0, currentTime + delta), duration);
      videoRef.current?.seek(target);
      setCurrentTime(target);
    },
    [currentTime, duration],
  );

  const handleVolumeChange = useCallback((val: number) => {
    setVolume(val);
    try {
      VolumeManager?.setVolume?.(val, { showUI: false });
    } catch {}
  }, []);

  const handleToggleOrientation = () => {
    try {
      if (isLandscape) {
        Orientation?.lockToPortrait?.();
        setIsLandscape(false);
      } else {
        Orientation?.lockToLandscape?.();
        setIsLandscape(true);
      }
    } catch {}
    resetHideTimer();
  };

  const handleCycleResizeMode = () => {
    setResizeMode(prev =>
      prev === 'contain' ? 'cover' : prev === 'cover' ? 'stretch' : 'contain',
    );
    resetHideTimer();
  };

  return (
    <View className="flex-1 bg-black justify-center">
      <Video
        ref={videoRef}
        source={{ uri: currentVideo.uri }}
        style={{ width: '100%', height: '100%' }}
        resizeMode={resizeMode}
        paused={!isPlaying}
        rate={playbackRate}
        onLoad={handleLoad}
        onProgress={handleProgress}
        onBuffer={({ isBuffering: b }) => setIsBuffering(b)}
        onEnd={handleEnd}
        progressUpdateInterval={1000}
      />

      {/* স্মুথ ব্রাইটনেস ডিমিং লেয়ার */}
      <View
        pointerEvents="none"
        className="absolute inset-0 bg-black"
        style={{ opacity: Math.max(0, 1 - brightness) * 0.85 }}
      />

      <GestureOverlay
        isLocked={isLocked}
        brightness={brightness}
        volume={volume}
        gestureBrightnessEnabled={gestureBrightnessEnabled}
        gestureVolumeEnabled={gestureVolumeEnabled}
        doubleTapSeekSeconds={doubleTapSeekSeconds}
        onToggleControls={handleToggleControls}
        onBrightnessChange={setBrightness}
        onVolumeChange={handleVolumeChange}
        onDoubleTapSeek={handleSeekDelta}
        onPinchZoom={zoomIn => setResizeMode(zoomIn ? 'cover' : 'contain')}
      />

      <PlayerControls
        visible={controlsVisible}
        isLocked={isLocked}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        title={currentVideo.title}
        currentTime={currentTime}
        duration={duration}
        playbackRate={playbackRate}
        resizeMode={resizeMode}
        isLandscape={isLandscape}
        hasPrev={currentIndex > 0}
        hasNext={currentIndex < playlist.length - 1}
        doubleTapSeekSeconds={doubleTapSeekSeconds}
        onBack={() => navigation.goBack()}
        onTogglePlay={() => {
          setIsPlaying(p => !p);
          resetHideTimer();
        }}
        onSeek={handleSeek}
        onSeekStart={() => setIsSeeking(true)}
        onSeekDelta={handleSeekDelta}
        onPrev={() => {
          if (currentIndex > 0) {
            setCurrentIndex(i => i - 1);
            setCurrentTime(0);
            setIsPlaying(true);
          }
        }}
        onNext={() => {
          if (currentIndex < playlist.length - 1) {
            setCurrentIndex(i => i + 1);
            setCurrentTime(0);
            setIsPlaying(true);
          }
        }}
        onToggleLock={() => {
          setIsLocked(l => !l);
          resetHideTimer();
        }}
        onOpenSpeedModal={() => setSpeedModalOpen(true)}
        onCycleResizeMode={handleCycleResizeMode}
        onToggleOrientation={handleToggleOrientation}
      />

      <RoundedModal
        visible={speedModalOpen}
        onClose={() => setSpeedModalOpen(false)}
        title="Playback Speed"
      >
        <View className="gap-1.5">
          {SPEED_LIST.map(spd => {
            const active = playbackRate === spd;
            return (
              <TouchableOpacity
                key={spd}
                onPress={() => {
                  setPlaybackRate(spd);
                  setSpeedModalOpen(false);
                }}
                className="flex-row items-center justify-between py-3 px-4 rounded-xl bg-white/5"
              >
                <Text
                  className={`text-sm ${
                    active ? 'text-[#FF0000] font-bold' : 'text-white'
                  }`}
                >
                  {spd === 1.0 ? 'Normal (1.0x)' : `${spd}x`}
                </Text>
                {active && <Check size={18} color="#FF0000" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </RoundedModal>
    </View>
  );
};
