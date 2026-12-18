/* eslint-disable react-native/no-inline-styles */
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, Film, Info, Play } from 'lucide-react-native';
import { RootStackParamList, SortBy, VideoItem } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { Header } from '../components/common/Header';
import { RoundedModal } from '../components/common/RoundedModal';
import { YouTubeVideoCard } from '../components/video/YouTubeVideoCard';
import { formatFileSize, formatRelativeDate } from '../utils/formatters';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const SORT_OPTIONS: { label: string; value: SortBy }[] = [
  { label: 'Date (Newest First)', value: 'date' },
  { label: 'Name (A–Z)', value: 'name' },
  { label: 'File Size', value: 'size' },
  { label: 'Time (Duration)', value: 'duration' },
];

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const {
    videos,
    folders,
    isScanning,
    sortBy,
    sortOrder,
    scanDeviceVideos,
    setSortBy,
    setSortOrder,
    getSortedVideos,
  } = useVideoStore();

  const [selectedFolderPath, setSelectedFolderPath] = useState<string>('ALL');
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const chipList = useMemo(() => {
    const items = [{ key: 'ALL', label: 'All Video' }];
    folders.slice(0, 12).forEach(f => {
      items.push({ key: f.path, label: f.name });
    });
    return items;
  }, [folders]);

  const filteredVideos = useMemo(() => {
    const base =
      selectedFolderPath === 'ALL'
        ? videos
        : videos.filter(v => v.folderPath === selectedFolderPath);
    return getSortedVideos(base);
  }, [videos, selectedFolderPath, sortBy, sortOrder, getSortedVideos]);

  const handlePlayVideo = (video: VideoItem) => {
    navigation.navigate('Player', {
      video,
      playlist: filteredVideos,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F0F]" edges={['top']}>
      <Header
        showBrand
        isScanning={isScanning}
        onRefreshPress={scanDeviceVideos}
        onSortPress={() => setSortModalVisible(true)}
        onSearchPress={() => navigation.navigate('Search')}
      />

      {/* YouTube-স্টাইল ফিল্টার চিপস */}
      {folders.length > 0 && (
        <View className="border-b border-white/5">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingVertical: 10,
              gap: 8,
            }}
          >
            {chipList.map(chip => {
              const active = selectedFolderPath === chip.key;
              return (
                <TouchableOpacity
                  key={chip.key}
                  activeOpacity={0.8}
                  onPress={() => setSelectedFolderPath(chip.key)}
                  className={`px-3.5 py-1.5 rounded-lg ${
                    active ? 'bg-white' : 'bg-[#272727]'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-black' : 'text-white'
                    }`}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* ভিডিও ফিড */}
      <FlatList
        data={filteredVideos}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={({ item }) => (
          <YouTubeVideoCard
            video={item}
            onPress={handlePlayVideo}
            onMorePress={v => setSelectedVideo(v)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={scanDeviceVideos}
            tintColor="#FF0000"
            colors={['#FF0000']}
            progressBackgroundColor="#1E1E1E"
          />
        }
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          !isScanning ? (
            <View className="flex-1 items-center justify-center pt-28 px-8">
              <Film size={48} color="#444444" />
              <Text className="text-white text-base font-bold mt-4">
                No Video Found
              </Text>
              <Text className="text-[#AAAAAA] text-xs text-center mt-1">
                Tap refresh for rescan
              </Text>
            </View>
          ) : null
        }
      />

      {/* সর্টিং মডাল */}
      <RoundedModal
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        title="Organize Video"
      >
        <View className="gap-1.5">
          {SORT_OPTIONS.map(opt => {
            const active = sortBy === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                activeOpacity={0.7}
                onPress={() => {
                  if (sortBy === opt.value) {
                    setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                  } else {
                    setSortBy(opt.value);
                    setSortOrder(opt.value === 'name' ? 'asc' : 'desc');
                  }
                  setSortModalVisible(false);
                }}
                className="flex-row items-center justify-between py-3.5 px-3 rounded-xl bg-white/5"
              >
                <Text
                  className={`text-sm ${
                    active
                      ? 'text-[#FF0000] font-bold'
                      : 'text-white font-medium'
                  }`}
                >
                  {opt.label}
                </Text>
                {active && <Check size={18} color="#FF0000" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </RoundedModal>

      {/* ভিডিও অপশন বটম মডাল */}
      <RoundedModal
        visible={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        title={selectedVideo?.title}
      >
        {selectedVideo && (
          <View className="gap-3">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const target = selectedVideo;
                setSelectedVideo(null);
                handlePlayVideo(target);
              }}
              className="flex-row items-center justify-center gap-2 bg-[#FF0000] py-3.5 px-4 rounded-2xl"
            >
              <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
              <Text className="text-white font-bold text-sm">Play</Text>
            </TouchableOpacity>

            <View className="bg-white/5 rounded-2xl p-4 gap-1.5">
              <View className="flex-row items-center gap-2 mb-1">
                <Info size={15} color="#AAAAAA" />
                <Text className="text-white text-xs font-bold">Details</Text>
              </View>
              <Text className="text-[#AAAAAA] text-xs">
                Folder:{' '}
                <Text className="text-white">{selectedVideo.folderName}</Text>
              </Text>
              <Text className="text-[#AAAAAA] text-xs">
                Size:{' '}
                <Text className="text-white">
                  {formatFileSize(selectedVideo.size)}
                </Text>
              </Text>
              <Text className="text-[#AAAAAA] text-xs">
                Time:{' '}
                <Text className="text-white">
                  {formatRelativeDate(selectedVideo.dateModified)}
                </Text>
              </Text>
            </View>
          </View>
        )}
      </RoundedModal>
    </SafeAreaView>
  );
};
