import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Film, MoreVertical } from 'lucide-react-native';
import { RootStackParamList, VideoItem } from '../../types/video.types';
import { useVideoStore } from '../../store/useVideoStore';
import { generateVideoThumbnail } from '../../services/videoScanner';
import {
  formatDuration,
  formatFileSize,
  formatRelativeDate,
} from '../../utils/formatters';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const YOUTUBE_AVATAR_COLORS = [
  '#C62828',
  '#AD1457',
  '#6A1B9A',
  '#283593',
  '#1565C0',
  '#00695C',
  '#2E7D32',
  '#EF6C00',
  '#4E342E',
  '#37474F',
];

const getAvatarColor = (name: string): string => {
  const safeName = name || 'V';
  let hash = 0;
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return YOUTUBE_AVATAR_COLORS[Math.abs(hash) % YOUTUBE_AVATAR_COLORS.length];
};

const getMonogram = (folderName: string): string => {
  const cleaned = (folderName || 'V').trim();
  const words = cleaned.split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 1).toUpperCase();
};

interface YouTubeVideoCardProps {
  video: VideoItem;
  onPress: (video: VideoItem) => void;
  onMorePress: (video: VideoItem) => void;
}

export const YouTubeVideoCard: React.FC<YouTubeVideoCardProps> = React.memo(
  ({ video, onPress, onMorePress }) => {
    const navigation = useNavigation<NavProp>();

    const cachedThumb = useVideoStore(s => s.thumbnailCache?.[video.id]);
    const cachedDuration = useVideoStore(s => s.durationCache?.[video.id]);
    const progress = useVideoStore(s => s.watchProgress?.[video.id]);
    const setThumbnail = useVideoStore(s => s.setThumbnail);

    // সেফ অপশনাল চেইনিং দিয়ে ফোল্ডারের প্রথম ভিডিওর থাম্বনেইল নেওয়া
    const channelAvatarUri = useVideoStore(s => {
      const folder = (s.folders || []).find(f => f.path === video.folderPath);
      const firstVideoId = folder?.videos?.[0]?.id;
      return (
        (firstVideoId ? s.thumbnailCache?.[firstVideoId] : undefined) ||
        folder?.thumbnail
      );
    });

    const [thumbUri, setThumbUri] = useState<string | undefined>(
      cachedThumb || video.thumbnail,
    );

    useEffect(() => {
      let isMounted = true;

      if (!thumbUri && video?.uri) {
        generateVideoThumbnail(video.uri).then(path => {
          if (isMounted && path) {
            const formatted = path.startsWith('file://')
              ? path
              : `file://${path}`;
            setThumbUri(formatted);
            setThumbnail(video.id, formatted);
          }
        });
      }

      return () => {
        isMounted = false;
      };
    }, [video?.id, video?.uri, thumbUri, setThumbnail]);

    const displayDuration =
      cachedDuration || video?.duration || progress?.duration || 0;

    const progressPercent =
      progress && progress.duration > 0
        ? Math.min(
            100,
            Math.max(0, (progress.position / progress.duration) * 100),
          )
        : 0;

    const avatarBg = useMemo(
      () => getAvatarColor(video?.folderName || 'Video'),
      [video?.folderName],
    );
    const monogram = useMemo(
      () => getMonogram(video?.folderName || 'Video'),
      [video?.folderName],
    );

    const avatarImage = channelAvatarUri || thumbUri;

    const handleOpenFolder = () => {
      if (!video?.folderPath) return;
      navigation.navigate('FolderVideos', {
        folderName: video.folderName || 'Folder',
        folderPath: video.folderPath,
      });
    };

    return (
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => onPress(video)}
        className="mb-5 bg-[#0F0F0F]"
      >
        {/* ১৬:৯ ফুল-ব্লিড থাম্বনেইল */}
        <View className="w-full aspect-video bg-[#1A1A1A] relative overflow-hidden">
          {thumbUri ? (
            <Image
              source={{ uri: thumbUri }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full items-center justify-center bg-[#181818]">
              <Film size={34} color="#3A3A3A" />
            </View>
          )}

          {/* ডিউরেশন পিল */}
          {displayDuration > 0 && (
            <View className="absolute bottom-2 right-2 bg-black/80 px-1.5 py-0.5 rounded-[4px]">
              <Text className="text-white text-[11px] font-semibold tracking-tight">
                {formatDuration(displayDuration)}
              </Text>
            </View>
          )}

          {/* YouTube-স্টাইল লাল ওয়াচ প্রোগ্রেস বার */}
          {progressPercent > 1 && (
            <View className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/25">
              <View
                className="h-full bg-[#FF0000]"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          )}
        </View>

        {/* ভিডিও ইনফো রো */}
        <View className="flex-row px-3 pt-3 items-start">
          {/* জেনুইন YouTube চ্যানেল অ্যাভাটার — ট্যাপ করলে ফোল্ডারে যাবে */}
          <TouchableOpacity
            onPress={handleOpenFolder}
            activeOpacity={0.75}
            className="w-9 h-9 rounded-full overflow-hidden items-center justify-center mr-3 mt-0.5"
            style={{ backgroundColor: avatarBg }}
          >
            {avatarImage ? (
              <Image
                source={{ uri: avatarImage }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <Text className="text-white font-semibold text-sm">
                {monogram}
              </Text>
            )}
          </TouchableOpacity>

          {/* টাইটেল ও মেটাডেটা */}
          <View className="flex-1 pr-2">
            <Text
              className="text-[#F1F1F1] text-[15px] font-medium leading-[20px]"
              numberOfLines={2}
            >
              {video.title}
            </Text>
            <Text
              className="text-[#AAAAAA] text-[12px] mt-0.5"
              numberOfLines={1}
            >
              {video.folderName} · {formatFileSize(video.size)} ·{' '}
              {formatRelativeDate(video.dateModified)}
            </Text>
          </View>

          {/* থ্রি-ডট মেনু */}
          <TouchableOpacity
            onPress={() => onMorePress(video)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="pl-1 pt-0.5"
          >
            <MoreVertical size={18} color="#AAAAAA" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  },
);
