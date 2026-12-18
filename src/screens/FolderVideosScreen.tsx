import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, Film, Info, Play } from 'lucide-react-native';
import { RootStackParamList, VideoItem } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { YouTubeVideoCard } from '../components/video/YouTubeVideoCard';
import { RoundedModal } from '../components/common/RoundedModal';
import { formatFileSize, formatRelativeDate } from '../utils/formatters';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type FolderRouteProp = RouteProp<RootStackParamList, 'FolderVideos'>;

export const FolderVideosScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<FolderRouteProp>();
  const { folderName, folderPath } = route.params;

  const { videos, getSortedVideos } = useVideoStore();
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  const folderVideos = useMemo(() => {
    const filtered = videos.filter(v => v.folderPath === folderPath);
    return getSortedVideos(filtered);
  }, [videos, folderPath, getSortedVideos]);

  const handlePlayVideo = (video: VideoItem) => {
    navigation.navigate('Player', {
      video,
      playlist: folderVideos,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F0F]" edges={['top']}>
      {/* টপ হেডার */}
      <View className="flex-row items-center justify-between px-3 py-3 border-b border-white/5 bg-[#0F0F0F]">
        <View className="flex-row items-center flex-1 pr-2">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center mr-1"
          >
            <ArrowLeft size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-white text-lg font-bold" numberOfLines={1}>
              {folderName}
            </Text>
            <Text className="text-[#AAAAAA] text-xs">
              {folderVideos.length} টি ভিডিও
            </Text>
          </View>
        </View>

        {folderVideos.length > 0 && (
          <TouchableOpacity
            onPress={() => handlePlayVideo(folderVideos[0])}
            activeOpacity={0.85}
            className="bg-[#FF0000] px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
          >
            <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
            <Text className="text-white text-xs font-bold">Play All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ভিডিও লিস্ট */}
      <FlatList
        data={folderVideos}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <YouTubeVideoCard
            video={item}
            onPress={handlePlayVideo}
            onMorePress={v => setSelectedVideo(v)}
          />
        )}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center pt-28 px-8">
            <Film size={48} color="#444444" />
            <Text className="text-white text-base font-bold mt-4">
              এই ফোল্ডারে কোনো ভিডিও নেই
            </Text>
          </View>
        }
      />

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
              <Text
                className="text-[#888888] text-[11px] mt-1"
                numberOfLines={2}
              >
                পাথ: {selectedVideo.path}
              </Text>
            </View>
          </View>
        )}
      </RoundedModal>
    </SafeAreaView>
  );
};
