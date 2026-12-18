import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { ChevronRight, Folder } from 'lucide-react-native';
import { FolderItem } from '../../types/video.types';
import { useVideoStore } from '../../store/useVideoStore';
import { formatFileSize } from '../../utils/formatters';

interface FolderListItemProps {
  folder: FolderItem;
  onPress: (folder: FolderItem) => void;
}

export const FolderListItem: React.FC<FolderListItemProps> = React.memo(
  ({ folder, onPress }) => {
    const firstVideoId = folder.videos[0]?.id;
    const cachedThumb = useVideoStore(s =>
      firstVideoId ? s.thumbnailCache[firstVideoId] : undefined,
    );
    const thumbUri = cachedThumb || folder.thumbnail;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onPress(folder)}
        className="flex-row items-center px-4 py-3 border-b border-white/5 bg-[#0F0F0F]"
      >
        {/* বাম পাশের থাম্বনেইল */}
        <View className="w-24 h-14 rounded-xl bg-[#1E1E1E] overflow-hidden items-center justify-center relative mr-3.5 border border-white/5">
          {thumbUri ? (
            <Image
              source={{ uri: thumbUri }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Folder size={24} color="#FF0000" />
          )}
          <View className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded">
            <Text className="text-white text-[10px] font-bold">
              {folder.videoCount}
            </Text>
          </View>
        </View>

        {/* ফোল্ডার ডিটেইলস */}
        <View className="flex-1 pr-2">
          <Text
            className="text-white text-[15px] font-semibold"
            numberOfLines={1}
          >
            {folder.name}
          </Text>
          <Text className="text-[#AAAAAA] text-xs mt-1" numberOfLines={1}>
            {folder.videoCount} videos • {formatFileSize(folder.totalSize)}
          </Text>
        </View>

        <ChevronRight size={18} color="#666666" />
      </TouchableOpacity>
    );
  },
);
