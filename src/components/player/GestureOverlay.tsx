import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  PanResponder,
  Dimensions,
  GestureResponderEvent,
} from 'react-native';
import {
  FastForward,
  Maximize2,
  Rewind,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react-native';

interface GestureOverlayProps {
  isLocked: boolean;
  brightness: number; // 0.1 থেকে 1.0
  volume: number; // 0.0 থেকে 1.0
  gestureBrightnessEnabled: boolean;
  gestureVolumeEnabled: boolean;
  doubleTapSeekSeconds: number;
  onToggleControls: () => void;
  onBrightnessChange: (val: number) => void;
  onVolumeChange: (val: number) => void;
  onDoubleTapSeek: (deltaSeconds: number) => void;
  onPinchZoom: (zoomedIn: boolean) => void;
}

type ActiveHud =
  | 'brightness'
  | 'volume'
  | 'seek-left'
  | 'seek-right'
  | 'zoom'
  | null;

export const GestureOverlay: React.FC<GestureOverlayProps> = ({
  isLocked,
  brightness,
  volume,
  gestureBrightnessEnabled,
  gestureVolumeEnabled,
  doubleTapSeekSeconds,
  onToggleControls,
  onBrightnessChange,
  onVolumeChange,
  onDoubleTapSeek,
  onPinchZoom,
}) => {
  const [activeHud, setActiveHud] = useState<ActiveHud>(null);
  const [hudValue, setHudValue] = useState<number>(0);
  const [zoomLabel, setZoomLabel] = useState<string>('');

  const lastTapRef = useRef<number>(0);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startValueRef = useRef<number>(0);
  const gestureModeRef = useRef<'none' | 'brightness' | 'volume' | 'pinch'>(
    'none',
  );
  const initialPinchDistRef = useRef<number>(0);

  const showTempHud = (type: ActiveHud, duration = 900) => {
    setActiveHud(type);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    hudTimerRef.current = setTimeout(() => {
      setActiveHud(null);
    }, duration);
  };

  const getPinchDistance = (evt: GestureResponderEvent) => {
    const touches = evt.nativeEvent.touches;
    if (touches.length < 2) return 0;
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gs) =>
          Math.abs(gs.dy) > 8 || Math.abs(gs.dx) > 8,

        onPanResponderGrant: evt => {
          gestureModeRef.current = 'none';
          if (evt.nativeEvent.touches.length >= 2 && !isLocked) {
            gestureModeRef.current = 'pinch';
            initialPinchDistRef.current = getPinchDistance(evt);
          }
        },

        onPanResponderMove: (evt, gs) => {
          if (isLocked) return;

          // দুই আঙুলে পিঞ্চ-টু-জুম
          if (evt.nativeEvent.touches.length >= 2) {
            const currentDist = getPinchDistance(evt);
            if (initialPinchDistRef.current === 0) {
              initialPinchDistRef.current = currentDist;
              return;
            }
            const diff = currentDist - initialPinchDistRef.current;
            if (Math.abs(diff) > 35) {
              const zoomIn = diff > 0;
              onPinchZoom(zoomIn);
              setZoomLabel(zoomIn ? 'Zoom to Fill' : 'Fit to Screen');
              showTempHud('zoom', 1000);
              initialPinchDistRef.current = currentDist;
            }
            return;
          }

          // ভার্টিক্যাল সোয়াইপ (বামে ব্রাইটনেস, ডানে ভলিউম)
          if (gestureModeRef.current === 'none' && Math.abs(gs.dy) > 12) {
            const screenWidth = Dimensions.get('window').width;
            const touchX = evt.nativeEvent.pageX;

            if (touchX < screenWidth / 2 && gestureBrightnessEnabled) {
              gestureModeRef.current = 'brightness';
              startValueRef.current = brightness;
            } else if (touchX >= screenWidth / 2 && gestureVolumeEnabled) {
              gestureModeRef.current = 'volume';
              startValueRef.current = volume;
            }
          }

          const sensitivity = 220;
          if (gestureModeRef.current === 'brightness') {
            const next = Math.min(
              1,
              Math.max(0.1, startValueRef.current - gs.dy / sensitivity),
            );
            onBrightnessChange(next);
            setHudValue(Math.round(next * 100));
            setActiveHud('brightness');
          } else if (gestureModeRef.current === 'volume') {
            const next = Math.min(
              1,
              Math.max(0, startValueRef.current - gs.dy / sensitivity),
            );
            onVolumeChange(next);
            setHudValue(Math.round(next * 100));
            setActiveHud('volume');
          }
        },

        onPanResponderRelease: (evt, gs) => {
          const moved = Math.abs(gs.dx) > 10 || Math.abs(gs.dy) > 10;

          if (gestureModeRef.current !== 'none') {
            gestureModeRef.current = 'none';
            initialPinchDistRef.current = 0;
            if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
            hudTimerRef.current = setTimeout(() => setActiveHud(null), 600);
            return;
          }

          if (moved) return;

          // সিঙ্গেল ও ডাবল ট্যাপ হ্যান্ডলিং
          const now = Date.now();
          const DOUBLE_TAP_DELAY = 260;

          if (!isLocked && now - lastTapRef.current < DOUBLE_TAP_DELAY) {
            if (singleTapTimerRef.current) {
              clearTimeout(singleTapTimerRef.current);
              singleTapTimerRef.current = null;
            }
            lastTapRef.current = 0;

            const screenWidth = Dimensions.get('window').width;
            const tapX = evt.nativeEvent.pageX;

            if (tapX < screenWidth / 2) {
              onDoubleTapSeek(-doubleTapSeekSeconds);
              showTempHud('seek-left', 750);
            } else {
              onDoubleTapSeek(doubleTapSeekSeconds);
              showTempHud('seek-right', 750);
            }
          } else {
            lastTapRef.current = now;
            singleTapTimerRef.current = setTimeout(() => {
              onToggleControls();
            }, DOUBLE_TAP_DELAY);
          }
        },
      }),
    [
      isLocked,
      brightness,
      volume,
      gestureBrightnessEnabled,
      gestureVolumeEnabled,
      doubleTapSeekSeconds,
      onToggleControls,
      onBrightnessChange,
      onVolumeChange,
      onDoubleTapSeek,
      onPinchZoom,
    ],
  );

  return (
    <View
      {...panResponder.panHandlers}
      className="absolute inset-0 items-center justify-center"
    >
      {/* ব্রাইটনেস বা ভলিউম HUD */}
      {(activeHud === 'brightness' || activeHud === 'volume') && (
        <View className="bg-black/80 px-5 py-3.5 rounded-2xl flex-row items-center gap-3 border border-white/10">
          {activeHud === 'brightness' ? (
            <Sun size={22} color="#FACC15" />
          ) : hudValue === 0 ? (
            <VolumeX size={22} color="#EF4444" />
          ) : (
            <Volume2 size={22} color="#38BDF8" />
          )}

          <View className="w-28 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <View
              className={`h-full rounded-full ${
                activeHud === 'brightness' ? 'bg-[#FACC15]' : 'bg-[#38BDF8]'
              }`}
              style={{ width: `${hudValue}%` }}
            />
          </View>

          <Text className="text-white text-xs font-bold w-9 text-right">
            {hudValue}%
          </Text>
        </View>
      )}

      {/* ডাবল-ট্যাপ সিক HUD */}
      {activeHud === 'seek-left' && (
        <View className="absolute left-12 bg-black/75 px-4 py-3 rounded-full flex-row items-center gap-1.5">
          <Rewind size={20} color="#FFFFFF" fill="#FFFFFF" />
          <Text className="text-white text-sm font-bold">
            -{doubleTapSeekSeconds}s
          </Text>
        </View>
      )}

      {activeHud === 'seek-right' && (
        <View className="absolute right-12 bg-black/75 px-4 py-3 rounded-full flex-row items-center gap-1.5">
          <Text className="text-white text-sm font-bold">
            +{doubleTapSeekSeconds}s
          </Text>
          <FastForward size={20} color="#FFFFFF" fill="#FFFFFF" />
        </View>
      )}

      {/* জুম HUD */}
      {activeHud === 'zoom' && (
        <View className="bg-black/80 px-4 py-2.5 rounded-full flex-row items-center gap-2 border border-white/10">
          <Maximize2 size={16} color="#FFFFFF" />
          <Text className="text-white text-xs font-bold">{zoomLabel}</Text>
        </View>
      )}
    </View>
  );
};
