import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Info, Play, Search, X } from 'lucide-react-native';
import { RootStackParamList, VideoItem } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { YouTubeVideoCard } from '../components/video/YouTubeVideoCard';
import { RoundedModal } from '../components/common/RoundedModal';
import { formatFileSize, formatRelativeDate } from '../utils/formatters';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export const SearchScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const videos = useVideoStore(s => s.videos);

  const [query, setQuery] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return videos.filter(
      v =>
        v.title.toLowerCase().includes(trimmed) ||
        v.folderName.toLowerCase().includes(trimmed),
    );
  }, [videos, query]);

  const handlePlayVideo = (video: VideoItem) => {
    navigation.navigate('Player', {
      video,
      playlist: results.length > 0 ? results : videos,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F0F]" edges={['top']}>
      {/* সার্চ বার */}
      <View className="flex-row items-center px-3 py-2.5 border-b border-white/5 gap-2">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center bg-[#222222] rounded-full px-4 h-11">
          <Search size={18} color="#AAAAAA" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="ভিডিও বা ফোল্ডার খুঁজুন..."
            placeholderTextColor="#888888"
            autoFocus
            returnKeyType="search"
            className="flex-1 text-white text-sm ml-2.5 py-0"
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color="#AAAAAA" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* সার্চ রেজাল্ট */}
      {query.trim().length === 0 ? (
        <View className="flex-1 items-center justify-center px-8 pb-20">
          <Search size={44} color="#333333" />
          <Text className="text-white text-base font-bold mt-4">
            Plaything-এ সার্চ করুন
          </Text>
          <Text className="text-[#888888] text-xs text-center mt-1">
            আপনার ফোনের যেকোনো ভিডিও বা ফোল্ডারের নাম লিখুন।
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <YouTubeVideoCard
              video={item}
              onPress={handlePlayVideo}
              onMorePress={v => setSelectedVideo(v)}
            />
          )}
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center pt-28 px-8">
              <Text className="text-white text-base font-bold">
                কোনো ভিডিও পাওয়া যায়নি
              </Text>
              <Text className="text-[#888888] text-xs text-center mt-1">
                "{query}" নামে কোনো ভিডিও বা ফোল্ডার নেই।
              </Text>
            </View>
          }
        />
      )}

      {/* ভিডিও অপশন মডাল */}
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
              className="flex-row items-center gap-3 bg-[#FF0000] py-3.5 px-4 rounded-2xl"
            >
              <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
              <Text className="text-white font-bold text-sm">
                ভিডিও প্লে করুন
              </Text>
            </TouchableOpacity>

            <View className="bg-white/5 rounded-2xl p-4 gap-2">
              <View className="flex-row items-center gap-2 mb-1">
                <Info size={16} color="#AAAAAA" />
                <Text className="text-white text-xs font-bold">
                  ভিডিও ডিটেইলস
                </Text>
              </View>
              <Text className="text-[#AAAAAA] text-xs">
                ফোল্ডার:{' '}
                <Text className="text-white">{selectedVideo.folderName}</Text>
              </Text>
              <Text className="text-[#AAAAAA] text-xs">
                সাইজ:{' '}
                <Text className="text-white">
                  {formatFileSize(selectedVideo.size)}
                </Text>
              </Text>
              <Text className="text-[#AAAAAA] text-xs">
                সময়:{' '}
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
