/* eslint-disable react-native/no-inline-styles */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  Animated,
  Image,
  Alert,
  LayoutChangeEvent,
  GestureResponderEvent,
  ViewToken,
} from 'react-native';
import ShareOriginalVideo from 'react-native-share';
import Slider from '@react-native-community/slider';
import Video, {
  OnLoadData,
  OnProgressData,
  VideoRef,
} from 'react-native-video';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  FastForward,
  Film,
  FolderOpen,
  Heart,
  Maximize2,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { RootStackParamList, VideoItem } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { formatDuration, formatFileSize } from '../utils/formatters';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

// পুরো অ্যাপ সেশনের জন্য দেখা ভিডিওর আইডি সেভ থাকবে
const sessionShownIds = new Set<string>();

// লাইক করা ভিডিওকে বেশি প্রাধান্য দিয়ে ওয়েটেড র‍্যান্ডম কিউ তৈরি
const buildWeightedShortsQueue = (
  allVideos: VideoItem[],
  likedMap: Record<string, boolean>,
): VideoItem[] => {
  const unseen = allVideos.filter(v => !sessionShownIds.has(v.id));
  if (unseen.length === 0) return [];

  const pool = [...unseen];
  const result: VideoItem[] = [];

  while (pool.length > 0) {
    let totalWeight = 0;
    for (const item of pool) {
      totalWeight += likedMap?.[item.id] ? 4 : 1;
    }

    let rand = Math.random() * totalWeight;
    let pickedIndex = 0;

    for (let i = 0; i < pool.length; i++) {
      const weight = likedMap?.[pool[i].id] ? 4 : 1;
      rand -= weight;
      if (rand <= 0) {
        pickedIndex = i;
        break;
      }
    }

    const [picked] = pool.splice(pickedIndex, 1);
    result.push(picked);
  }

  return result;
};

interface ShortItemProps {
  video: VideoItem;
  height: number;
  isActive: boolean;
  isMuted: boolean;
  isLiked: boolean;
  thumbnail?: string;
  onToggleMute: () => void;
  onToggleLike: (forceLike?: boolean) => void;
  onShare: () => void;
  onOpenFolder: () => void;
  onOpenFullPlayer: () => void;
}

const ShortVideoItem: React.FC<ShortItemProps> = React.memo(
  ({
    video,
    height,
    isActive,
    isMuted,
    isLiked,
    thumbnail,
    onToggleMute,
    onToggleLike,
    onShare,
    onOpenFolder,
    onOpenFullPlayer,
  }) => {
    const videoRef = useRef<VideoRef>(null);

    const [paused, setPaused] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(video.duration || 0);
    const [isSeeking, setIsSeeking] = useState(false);

    const [showFeedbackIcon, setShowFeedbackIcon] = useState<
      'play' | 'pause' | null
    >(null);
    const [heartPos, setHeartPos] = useState<{ x: number; y: number } | null>(
      null,
    );

    const lastTapRef = useRef<number>(0);
    const isLongPressingRef = useRef<boolean>(false);
    const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );
    const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const heartScale = useRef(new Animated.Value(0)).current;
    const heartOpacity = useRef(new Animated.Value(0)).current;
    const heartTranslateY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (isActive) {
        setPaused(false);
        setPlaybackRate(1.0);
      } else {
        setPaused(true);
        setPlaybackRate(1.0);
        setCurrentTime(0);
        setIsSeeking(false);
      }
    }, [isActive]);

    useEffect(() => {
      return () => {
        if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
        if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      };
    }, []);

    const triggerHeartAnimation = (x: number, y: number) => {
      setHeartPos({ x, y });
      heartScale.setValue(0.3);
      heartOpacity.setValue(1);
      heartTranslateY.setValue(0);

      Animated.parallel([
        Animated.spring(heartScale, {
          toValue: 1.35,
          friction: 4,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.timing(heartTranslateY, {
          toValue: -45,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(350),
          Animated.timing(heartOpacity, {
            toValue: 0,
            duration: 350,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    };

    const handleScreenPress = (evt: GestureResponderEvent) => {
      if (isLongPressingRef.current) return;

      const now = Date.now();
      const DOUBLE_TAP_DELAY = 250;
      const { locationX, locationY } = evt.nativeEvent;

      if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
        if (singleTapTimerRef.current) {
          clearTimeout(singleTapTimerRef.current);
          singleTapTimerRef.current = null;
        }
        lastTapRef.current = 0;
        onToggleLike(true);
        triggerHeartAnimation(locationX, locationY);
      } else {
        lastTapRef.current = now;
        singleTapTimerRef.current = setTimeout(() => {
          setPaused(prev => {
            const nextPaused = !prev;
            setShowFeedbackIcon(nextPaused ? 'pause' : 'play');
            if (feedbackTimerRef.current) {
              clearTimeout(feedbackTimerRef.current);
            }
            if (!nextPaused) {
              feedbackTimerRef.current = setTimeout(() => {
                setShowFeedbackIcon(null);
              }, 550);
            }
            return nextPaused;
          });
        }, DOUBLE_TAP_DELAY);
      }
    };

    const handleLongPress = () => {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      isLongPressingRef.current = true;
      setPaused(false);
      setShowFeedbackIcon(null);
      setPlaybackRate(2.0);
    };

    const handlePressOut = () => {
      if (isLongPressingRef.current) {
        setPlaybackRate(1.0);
        setTimeout(() => {
          isLongPressingRef.current = false;
        }, 80);
      }
    };

    const handleLoad = (data: OnLoadData) => {
      if (data.duration > 0) {
        setDuration(data.duration);
      }
    };

    const handleProgress = (data: OnProgressData) => {
      if (!isSeeking) {
        setCurrentTime(data.currentTime);
      }
      if (data.seekableDuration > 0 && duration === 0) {
        setDuration(data.seekableDuration);
      }
    };

    const handleSeekComplete = (val: number) => {
      const target = Math.min(Math.max(0, val), duration);
      videoRef.current?.seek(target);
      setCurrentTime(target);
      setIsSeeking(false);
    };

    return (
      <View
        style={{ height }}
        className="w-full bg-black relative overflow-hidden"
      >
        {/* ভিডিও লেয়ার */}
        <View pointerEvents="none" className="flex-1">
          {isActive ? (
            <Video
              ref={videoRef}
              source={{ uri: video.uri }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
              repeat
              muted={isMuted}
              paused={paused}
              rate={playbackRate}
              onLoad={handleLoad}
              onProgress={handleProgress}
              progressUpdateInterval={200}
            />
          ) : thumbnail ? (
            <Image
              source={{ uri: thumbnail }}
              className="w-full h-full opacity-80"
              resizeMode="contain"
            />
          ) : (
            <View className="flex-1 items-center justify-center bg-[#0A0A0A]">
              <Film size={44} color="#333333" />
            </View>
          )}
        </View>

        {/* টাচ ওভারলে: সিঙ্গেল ট্যাপ (Pause), ডাবল ট্যাপ (Love), লং প্রেস (2x Speed) */}
        <Pressable
          onPress={handleScreenPress}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          delayLongPress={240}
          className="absolute inset-0"
        />

        {/* ডাবল-ট্যাপ ফ্লোটিং হার্ট অ্যানিমেশন */}
        {heartPos && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: heartPos.x - 48,
              top: heartPos.y - 48,
              opacity: heartOpacity,
              transform: [
                { translateY: heartTranslateY },
                { scale: heartScale },
                { rotate: '-10deg' },
              ],
            }}
          >
            <Heart size={96} color="#FF0000" fill="#FF0000" />
          </Animated.View>
        )}

        {/* প্লে / পজ সেন্টার ইন্ডিকেটর */}
        {(paused || showFeedbackIcon) && playbackRate === 1.0 && !isSeeking && (
          <View
            pointerEvents="none"
            className="absolute inset-0 items-center justify-center"
          >
            <View className="w-16 h-16 rounded-full bg-black/60 items-center justify-center border border-white/15">
              {paused ? (
                <Play size={30} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Pause size={30} color="#FFFFFF" fill="#FFFFFF" />
              )}
            </View>
          </View>
        )}

        {/* 2x স্পিড ইন্ডিকেটর ব্যাজ */}
        {playbackRate > 1.0 && (
          <View
            pointerEvents="none"
            className="absolute top-14 self-center bg-black/75 px-4 py-1.5 rounded-full flex-row items-center gap-1.5 border border-white/15"
          >
            <Text className="text-white text-xs font-bold">2x Speed</Text>
            <FastForward size={14} color="#FF0000" fill="#FF0000" />
          </View>
        )}

        {/* টপ শর্টস টাইটেল */}
        <View
          pointerEvents="none"
          className="absolute top-12 left-4 flex-row items-center gap-2"
        >
          <Text className="text-white text-xl font-extrabold tracking-tight">
            Shorts
          </Text>
        </View>

        {/* ডান পাশের YouTube Shorts অ্যাকশন বার */}
        <View className="absolute right-3 bottom-16 items-center gap-4">
          <TouchableOpacity
            onPress={() => onToggleLike()}
            activeOpacity={0.75}
            className="items-center"
          >
            <View className="w-12 h-12 rounded-full bg-black/50 items-center justify-center border border-white/10">
              <Heart
                size={24}
                color={isLiked ? '#FF0000' : '#FFFFFF'}
                fill={isLiked ? '#FF0000' : 'transparent'}
              />
            </View>
            <Text className="text-white text-[11px] font-semibold mt-1">
              {isLiked ? 'Liked' : 'Like'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onToggleMute}
            activeOpacity={0.75}
            className="items-center"
          >
            <View className="w-12 h-12 rounded-full bg-black/50 items-center justify-center border border-white/10">
              {isMuted ? (
                <VolumeX size={22} color="#EF4444" />
              ) : (
                <Volume2 size={22} color="#FFFFFF" />
              )}
            </View>
            <Text className="text-white text-[11px] font-semibold mt-1">
              {isMuted ? 'Muted' : 'Sound'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onShare}
            activeOpacity={0.75}
            className="items-center"
          >
            <View className="w-12 h-12 rounded-full bg-black/50 items-center justify-center border border-white/10">
              <Share2 size={21} color="#FFFFFF" />
            </View>
            <Text className="text-white text-[11px] font-semibold mt-1">
              Share
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onOpenFullPlayer}
            activeOpacity={0.75}
            className="items-center"
          >
            <View className="w-12 h-12 rounded-full bg-black/50 items-center justify-center border border-white/10">
              <Maximize2 size={20} color="#FFFFFF" />
            </View>
            <Text className="text-white text-[11px] font-semibold mt-1">
              Player
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onOpenFolder}
            activeOpacity={0.8}
            className="w-11 h-11 rounded-xl overflow-hidden bg-[#222222] border-2 border-white/80 items-center justify-center mt-1"
          >
            {thumbnail ? (
              <Image
                source={{ uri: thumbnail }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <FolderOpen size={18} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>

        {/* নিচের বাম পাশ: চ্যানেল (ফোল্ডার) ও টাইটেল */}
        <View className="absolute bottom-10 left-4 right-20">
          <TouchableOpacity
            onPress={onOpenFolder}
            activeOpacity={0.8}
            className="flex-row items-center gap-2.5 mb-2"
          >
            <View className="w-9 h-9 rounded-full overflow-hidden bg-[#FF0000] items-center justify-center border border-white/25">
              {thumbnail ? (
                <Image
                  source={{ uri: thumbnail }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-white font-bold text-xs">
                  {(video.folderName?.[0] || 'V').toUpperCase()}
                </Text>
              )}
            </View>
            <Text className="text-white font-bold text-sm" numberOfLines={1}>
              @{video.folderName}
            </Text>
            <View className="bg-white/20 px-2.5 py-0.5 rounded-full">
              <Text className="text-white text-[10px] font-semibold">
                {formatFileSize(video.size)}
              </Text>
            </View>
          </TouchableOpacity>

          <Text
            className="text-white text-[14px] font-medium leading-5"
            numberOfLines={2}
          >
            {video.title}
          </Text>
        </View>

        {/* স্লাইড করার সময় ফ্লোটিং টাইম ইন্ডিকেটর */}
        {isSeeking && (
          <View
            pointerEvents="none"
            className="absolute bottom-12 self-center bg-black/85 px-4 py-1.5 rounded-full border border-white/15"
          >
            <Text className="text-white text-sm font-bold">
              {formatDuration(currentTime)}{' '}
              <Text className="text-white/60">
                / {formatDuration(duration)}
              </Text>
            </Text>
          </View>
        )}

        {/* YouTube Shorts ইন্টারেক্টিভ সিকবার (টেনে সামনে-পেছনে নেওয়া যাবে) */}
        <View className="absolute bottom-0 left-0 right-0 justify-center">
          <Slider
            style={{ width: '100%', height: 28, marginBottom: -8 }}
            minimumValue={0}
            maximumValue={duration > 0 ? duration : 1}
            value={currentTime}
            minimumTrackTintColor="#FF0000"
            maximumTrackTintColor="rgba(255,255,255,0.28)"
            thumbTintColor={isSeeking ? '#FF0000' : 'transparent'}
            onSlidingStart={() => setIsSeeking(true)}
            onValueChange={val => setCurrentTime(val)}
            onSlidingComplete={handleSeekComplete}
          />
        </View>
      </View>
    );
  },
);

export const ShortsScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const isFocused = useIsFocused();

  const videos = useVideoStore(s => s.videos);
  const likedVideos = useVideoStore(s => s.likedVideos);
  const thumbnailCache = useVideoStore(s => s.thumbnailCache);
  const toggleLikeVideo = useVideoStore(s => s.toggleLikeVideo);

  const [containerHeight, setContainerHeight] = useState<number>(0);
  const [shortsQueue, setShortsQueue] = useState<VideoItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    if (videos.length > 0 && shortsQueue.length === 0) {
      const queue = buildWeightedShortsQueue(videos, likedVideos);
      if (queue.length > 0) {
        sessionShownIds.add(queue[0].id);
      }
      setShortsQueue(queue);
      setActiveIndex(0);
    }
  }, [videos, shortsQueue.length, likedVideos]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && h !== containerHeight) {
      setContainerHeight(h);
    }
  };

  const handleShareVideo = useCallback(async (video: VideoItem) => {
    try {
      const cleanPath = video.path.startsWith('file://')
        ? video.path.replace('file://', '')
        : video.path;

      await ShareOriginalVideo.open({
        title: video.title,
        url: `file://${cleanPath}`,
        type: 'video/*',
        failOnCancel: false,
      });
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        Alert.alert('Error!', 'Some problem occured to share this video');
      }
    }
  }, []);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 70,
  }).current;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        const idx = viewableItems[0].index;
        setActiveIndex(idx);
        const item = viewableItems[0].item as VideoItem | undefined;
        if (item?.id) {
          sessionShownIds.add(item.id);
        }
      }
    },
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: VideoItem; index: number }) => (
      <ShortVideoItem
        video={item}
        height={containerHeight}
        isActive={isFocused && index === activeIndex}
        isMuted={isMuted}
        isLiked={!!likedVideos?.[item.id]}
        thumbnail={thumbnailCache?.[item.id] || item.thumbnail}
        onToggleMute={() => setIsMuted(m => !m)}
        onToggleLike={force => toggleLikeVideo(item.id, force)}
        onShare={() => handleShareVideo(item)}
        onOpenFolder={() =>
          navigation.navigate('FolderVideos', {
            folderName: item.folderName,
            folderPath: item.folderPath,
          })
        }
        onOpenFullPlayer={() =>
          navigation.navigate('Player', {
            video: item,
            playlist: shortsQueue,
          })
        }
      />
    ),
    [
      containerHeight,
      isFocused,
      activeIndex,
      isMuted,
      likedVideos,
      thumbnailCache,
      toggleLikeVideo,
      handleShareVideo,
      navigation,
      shortsQueue,
    ],
  );

  const keyExtractor = useMemo(
    () => (item: VideoItem, idx: number) => `${item.id}-${idx}`,
    [],
  );

  return (
    <View className="flex-1 bg-black" onLayout={handleLayout}>
      {containerHeight > 0 && shortsQueue.length > 0 ? (
        <FlatList
          data={shortsQueue}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          pagingEnabled
          snapToInterval={containerHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews
          getItemLayout={(_, index) => ({
            length: containerHeight,
            offset: containerHeight * index,
            index,
          })}
        />
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          <Film size={48} color="#444444" />
          <Text className="text-white text-base font-bold mt-4">
            No Shorts Found
          </Text>
          <Text className="text-[#888888] text-xs text-center mt-1">
            All video from this session are watched or no video found
          </Text>
        </View>
      )}
    </View>
  );
};

export default ShortsScreen;
