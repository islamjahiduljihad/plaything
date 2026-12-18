/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  ArrowLeft,
  FastForward,
  Gauge,
  Lock,
  Maximize,
  Minimize,
  Pause,
  Play,
  Rewind,
  RotateCw,
  SkipBack,
  SkipForward,
  Unlock,
} from 'lucide-react-native';
import { formatDuration } from '../../utils/formatters';

interface PlayerControlsProps {
  visible: boolean;
  isLocked: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  title: string;
  currentTime: number;
  duration: number;
  playbackRate: number;
  resizeMode: 'contain' | 'cover' | 'stretch';
  isLandscape: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  doubleTapSeekSeconds: number;
  onBack: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSeekStart: () => void;
  onSeekDelta: (delta: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLock: () => void;
  onOpenSpeedModal: () => void;
  onCycleResizeMode: () => void;
  onToggleOrientation: () => void;
}

export const PlayerControls: React.FC<PlayerControlsProps> = ({
  visible,
  isLocked,
  isPlaying,
  isBuffering,
  title,
  currentTime,
  duration,
  playbackRate,
  resizeMode,
  isLandscape,
  hasPrev,
  hasNext,
  doubleTapSeekSeconds,
  onBack,
  onTogglePlay,
  onSeek,
  onSeekStart,
  onSeekDelta,
  onPrev,
  onNext,
  onToggleLock,
  onOpenSpeedModal,
  onCycleResizeMode,
  onToggleOrientation,
}) => {
  if (!visible) return null;

  if (isLocked) {
    return (
      <View
        pointerEvents="box-none"
        className="absolute inset-0 justify-center items-start pl-5"
      >
        <TouchableOpacity
          onPress={onToggleLock}
          activeOpacity={0.8}
          className="bg-black/80 px-4 py-3 rounded-full flex-row items-center gap-2 border border-white/15"
        >
          <Unlock size={18} color="#FF0000" />
          <Text className="text-white text-xs font-bold">Unlock</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-0 justify-between bg-black/45 px-4 py-4"
    >
      {/* টপ বার */}
      <View className="flex-row items-center justify-between pt-1">
        <View className="flex-row items-center flex-1 pr-3">
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center mr-1"
          >
            <ArrowLeft size={23} color="#FFFFFF" />
          </TouchableOpacity>
          <Text
            className="text-white text-sm font-semibold flex-1"
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <View className="flex-row items-center gap-1">
          <TouchableOpacity
            onPress={onOpenSpeedModal}
            activeOpacity={0.7}
            className="px-2.5 py-1.5 rounded-full bg-white/15 flex-row items-center gap-1"
          >
            <Gauge size={14} color="#FFFFFF" />
            <Text className="text-white text-xs font-bold">
              {playbackRate}x
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onCycleResizeMode}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            {resizeMode === 'cover' ? (
              <Minimize size={19} color="#FFFFFF" />
            ) : (
              <Maximize size={19} color="#FFFFFF" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onToggleLock}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <Lock size={19} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* সেন্টার কন্ট্রোলস */}
      <View className="flex-row items-center justify-center gap-6">
        <TouchableOpacity
          onPress={onPrev}
          disabled={!hasPrev}
          activeOpacity={0.7}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            hasPrev ? 'bg-black/40' : 'opacity-30'
          }`}
        >
          <SkipBack size={22} color="#FFFFFF" fill="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onSeekDelta(-doubleTapSeekSeconds)}
          activeOpacity={0.7}
          className="w-12 h-12 rounded-full bg-black/40 items-center justify-center"
        >
          <Rewind size={22} color="#FFFFFF" fill="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onTogglePlay}
          activeOpacity={0.85}
          className="w-16 h-16 rounded-full bg-black/65 items-center justify-center border border-white/15"
        >
          {isBuffering ? (
            <ActivityIndicator size="large" color="#FF0000" />
          ) : isPlaying ? (
            <Pause size={30} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Play size={30} color="#FFFFFF" fill="#FFFFFF" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onSeekDelta(doubleTapSeekSeconds)}
          activeOpacity={0.7}
          className="w-12 h-12 rounded-full bg-black/40 items-center justify-center"
        >
          <FastForward size={22} color="#FFFFFF" fill="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onNext}
          disabled={!hasNext}
          activeOpacity={0.7}
          className={`w-11 h-11 rounded-full items-center justify-center ${
            hasNext ? 'bg-black/40' : 'opacity-30'
          }`}
        >
          <SkipForward size={22} color="#FFFFFF" fill="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* বটম সিকবার ও রোটেশন */}
      <View className="pb-1">
        <View className="flex-row items-center justify-between px-1 mb-1">
          <Text className="text-white text-xs font-semibold">
            {formatDuration(currentTime)}{' '}
            <Text className="text-white/60">/ {formatDuration(duration)}</Text>
          </Text>

          <View className="flex-row items-center gap-3">
            <Text className="text-white/70 text-[11px] uppercase font-semibold">
              {resizeMode}
            </Text>
            <TouchableOpacity
              onPress={onToggleOrientation}
              activeOpacity={0.7}
              className="w-9 h-9 rounded-full bg-white/15 items-center justify-center"
            >
              <RotateCw size={17} color={isLandscape ? '#FF0000' : '#FFFFFF'} />
            </TouchableOpacity>
          </View>
        </View>

        <Slider
          style={{ width: '100%', height: 32 }}
          minimumValue={0}
          maximumValue={duration > 0 ? duration : 1}
          value={currentTime}
          minimumTrackTintColor="#FF0000"
          maximumTrackTintColor="rgba(255,255,255,0.3)"
          thumbTintColor="#FF0000"
          onSlidingStart={onSeekStart}
          onSlidingComplete={onSeek}
        />
      </View>
    </View>
  );
};
