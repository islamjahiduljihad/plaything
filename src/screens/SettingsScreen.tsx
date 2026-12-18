/* eslint-disable react-native/no-inline-styles */
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  ChevronRight,
  FastForward,
  Gauge,
  LayoutGrid,
  Play,
  PlayCircle,
  RotateCcw,
  Sun,
  Trash2,
  Volume2,
} from 'lucide-react-native';
import { useSettingsStore } from '../store/useSettingsStore';
import { useVideoStore } from '../store/useVideoStore';
import { Header } from '../components/common/Header';
import { RoundedModal } from '../components/common/RoundedModal';

const SEEK_OPTIONS = [5, 10, 15, 30];
const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

export const SettingsScreen: React.FC = () => {
  const {
    folderViewMode,
    autoPlayNext,
    rememberPlaybackPosition,
    doubleTapSeekSeconds,
    defaultPlaybackSpeed,
    gestureVolumeEnabled,
    gestureBrightnessEnabled,
    toggleFolderViewMode,
    setAutoPlayNext,
    setRememberPlaybackPosition,
    setDoubleTapSeekSeconds,
    setDefaultPlaybackSpeed,
    setGestureVolumeEnabled,
    setGestureBrightnessEnabled,
    resetSettings,
  } = useSettingsStore();

  const clearWatchHistory = useVideoStore(s => s.clearWatchHistory);
  const [seekModalOpen, setSeekModalOpen] = useState(false);
  const [speedModalOpen, setSpeedModalOpen] = useState(false);

  const confirmAction = (title: string, onConfirm: () => void) => {
    Alert.alert(title, 'Are you confirm?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: onConfirm },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F0F]" edges={['top']}>
      <Header showBrand={false} title="Settings" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 14, paddingBottom: 36, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        {/* প্লেব্যাক */}
        <View>
          <Text className="text-[#888888] text-xs font-bold uppercase tracking-wider px-2 mb-2">
            Playback
          </Text>
          <View className="bg-[#1A1A1A] rounded-3xl overflow-hidden border border-white/5">
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5">
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-[#FF0000]/15 items-center justify-center">
                  <PlayCircle size={18} color="#FF0000" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Auto-play next
                </Text>
              </View>
              <Switch
                value={autoPlayNext}
                onValueChange={setAutoPlayNext}
                trackColor={{ false: '#333333', true: '#FF0000' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5">
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-white/10 items-center justify-center">
                  <RotateCcw size={18} color="#FFFFFF" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Resume playback
                </Text>
              </View>
              <Switch
                value={rememberPlaybackPosition}
                onValueChange={setRememberPlaybackPosition}
                trackColor={{ false: '#333333', true: '#FF0000' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity
              onPress={() => setSeekModalOpen(true)}
              activeOpacity={0.7}
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5"
            >
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-white/10 items-center justify-center">
                  <FastForward size={18} color="#FFFFFF" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Double-tap seek
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Text className="text-[#AAAAAA] text-xs font-semibold">
                  {doubleTapSeekSeconds}s
                </Text>
                <ChevronRight size={16} color="#666666" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSpeedModalOpen(true)}
              activeOpacity={0.7}
              className="flex-row items-center justify-between px-4 py-3.5"
            >
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-white/10 items-center justify-center">
                  <Gauge size={18} color="#FFFFFF" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Default speed
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Text className="text-[#AAAAAA] text-xs font-semibold">
                  {defaultPlaybackSpeed}x
                </Text>
                <ChevronRight size={16} color="#666666" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* জেশ্চার */}
        <View>
          <Text className="text-[#888888] text-xs font-bold uppercase tracking-wider px-2 mb-2">
            Gestures
          </Text>
          <View className="bg-[#1A1A1A] rounded-3xl overflow-hidden border border-white/5">
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5">
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-yellow-400/15 items-center justify-center">
                  <Sun size={18} color="#FACC15" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Brightness swipe
                </Text>
              </View>
              <Switch
                value={gestureBrightnessEnabled}
                onValueChange={setGestureBrightnessEnabled}
                trackColor={{ false: '#333333', true: '#FF0000' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View className="flex-row items-center justify-between px-4 py-3.5">
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-sky-400/15 items-center justify-center">
                  <Volume2 size={18} color="#38BDF8" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Volume swipe
                </Text>
              </View>
              <Switch
                value={gestureVolumeEnabled}
                onValueChange={setGestureVolumeEnabled}
                trackColor={{ false: '#333333', true: '#FF0000' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>

        {/* জেনারেল */}
        <View>
          <Text className="text-[#888888] text-xs font-bold uppercase tracking-wider px-2 mb-2">
            General
          </Text>
          <View className="bg-[#1A1A1A] rounded-3xl overflow-hidden border border-white/5">
            <TouchableOpacity
              onPress={toggleFolderViewMode}
              activeOpacity={0.7}
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5"
            >
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-white/10 items-center justify-center">
                  <LayoutGrid size={18} color="#FFFFFF" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Folder layout
                </Text>
              </View>
              <View className="bg-[#FF0000]/15 px-3 py-1 rounded-full">
                <Text className="text-[#FF0000] text-xs font-bold uppercase">
                  {folderViewMode}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                confirmAction('Clear watch history', clearWatchHistory)
              }
              activeOpacity={0.7}
              className="flex-row items-center justify-between px-4 py-3.5 border-b border-white/5"
            >
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-red-500/15 items-center justify-center">
                  <Trash2 size={18} color="#EF4444" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Clear watch history
                </Text>
              </View>
              <ChevronRight size={16} color="#666666" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => confirmAction('Reset settings', resetSettings)}
              activeOpacity={0.7}
              className="flex-row items-center justify-between px-4 py-3.5"
            >
              <View className="flex-row items-center gap-3.5">
                <View className="w-9 h-9 rounded-2xl bg-white/10 items-center justify-center">
                  <RotateCcw size={18} color="#AAAAAA" />
                </View>
                <Text className="text-white text-[14px] font-medium">
                  Reset settings
                </Text>
              </View>
              <ChevronRight size={16} color="#666666" />
            </TouchableOpacity>
          </View>
        </View>

        {/* অ্যাপ ব্র্যান্ড ফুটার */}
        <TouchableOpacity onLongPress={() =>{
          Alert.alert("Jahidul Islam Jihad","Developer of plaything")
        }}>
          <View className="items-center pt-3">
            <View className="flex-row items-center gap-1.5">
              <View className="bg-[#FF0000] px-1.5 py-1 rounded-md">
                <Play size={10} color="#FFFFFF" fill="#FFFFFF" />
              </View>
              <Text className="text-white font-bold text-sm">Plaything</Text>
            </View>
            <Text className="text-[#666666] text-[11px] mt-1">v1.0.0</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* ডাবল-ট্যাপ সিক মডাল */}
      <RoundedModal
        visible={seekModalOpen}
        onClose={() => setSeekModalOpen(false)}
        title="Double-tap seek"
      >
        <View className="gap-1.5">
          {SEEK_OPTIONS.map(sec => {
            const active = doubleTapSeekSeconds === sec;
            return (
              <TouchableOpacity
                key={sec}
                onPress={() => {
                  setDoubleTapSeekSeconds(sec);
                  setSeekModalOpen(false);
                }}
                className="flex-row items-center justify-between py-3.5 px-4 rounded-xl bg-white/5"
              >
                <Text
                  className={`text-sm ${
                    active ? 'text-[#FF0000] font-bold' : 'text-white'
                  }`}
                >
                  {sec} seconds
                </Text>
                {active && <Check size={18} color="#FF0000" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </RoundedModal>

      {/* Developer Modal */}
      <RoundedModal
        visible={seekModalOpen}
        onClose={() => setSeekModalOpen(false)}
        title="Double-tap seek"
      >
        <View className="gap-1.5">
          {SEEK_OPTIONS.map(sec => {
            const active = doubleTapSeekSeconds === sec;
            return (
              <TouchableOpacity
                key={sec}
                onPress={() => {
                  setDoubleTapSeekSeconds(sec);
                  setSeekModalOpen(false);
                }}
                className="flex-row items-center justify-between py-3.5 px-4 rounded-xl bg-white/5"
              >
                <Text
                  className={`text-sm ${
                    active ? 'text-[#FF0000] font-bold' : 'text-white'
                  }`}
                >
                  {sec} seconds
                </Text>
                {active && <Check size={18} color="#FF0000" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </RoundedModal>

      {/* স্পিড মডাল */}
      <RoundedModal
        visible={speedModalOpen}
        onClose={() => setSpeedModalOpen(false)}
        title="Default speed"
      >
        <View className="gap-1.5">
          {SPEED_OPTIONS.map(spd => {
            const active = defaultPlaybackSpeed === spd;
            return (
              <TouchableOpacity
                key={spd}
                onPress={() => {
                  setDefaultPlaybackSpeed(spd);
                  setSpeedModalOpen(false);
                }}
                className="flex-row items-center justify-between py-3.5 px-4 rounded-xl bg-white/5"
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
    </SafeAreaView>
  );
};
