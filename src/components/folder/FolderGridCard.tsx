import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Folder, PlaySquare } from 'lucide-react-native';
import { FolderItem } from '../../types/video.types';
import { useVideoStore } from '../../store/useVideoStore';
import { formatFileSize } from '../../utils/formatters';

interface FolderGridCardProps {
  folder: FolderItem;
  onPress: (folder: FolderItem) => void;
}

export const FolderGridCard: React.FC<FolderGridCardProps> = React.memo(
  ({ folder, onPress }) => {
    const firstVideoId = folder.videos[0]?.id;
    const cachedThumb = useVideoStore(s =>
      firstVideoId ? s.thumbnailCache[firstVideoId] : undefined,
    );
    const thumbUri = cachedThumb || folder.thumbnail;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPress(folder)}
        className="flex-1 m-1.5 bg-[#181818] rounded-2xl overflow-hidden border border-white/5"
      >
        {/* থাম্বনেইল এরিয়া */}
        <View className="w-full aspect-video bg-[#222222] relative items-center justify-center">
          {thumbUri ? (
            <Image
              source={{ uri: thumbUri }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Folder size={34} color="#666666" />
          )}

          {/* ভিডিও কাউন্ট ব্যাজ */}
          <View className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 rounded-md flex-row items-center gap-1">
            <PlaySquare size={11} color="#FFFFFF" />
            <Text className="text-white text-[11px] font-bold">
              {folder.videoCount}
            </Text>
          </View>
        </View>

        {/* ফোল্ডার ইনফো */}
        <View className="p-3">
          <Text className="text-white text-sm font-semibold" numberOfLines={1}>
            {folder.name}
          </Text>
          <Text className="text-[#AAAAAA] text-xs mt-1" numberOfLines={1}>
            {folder.videoCount} videos • {formatFileSize(folder.totalSize)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  },
);
