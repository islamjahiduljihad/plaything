import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import {
  Play,
  Search,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react-native';

interface HeaderProps {
  title?: string;
  showBrand?: boolean;
  isScanning?: boolean;
  onSearchPress?: () => void;
  onSortPress?: () => void;
  onRefreshPress?: () => void;
  rightExtra?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBrand = true,
  isScanning = false,
  onSearchPress,
  onSortPress,
  onRefreshPress,
  rightExtra,
}) => {
  return (
    <View className="bg-[#0F0F0F] px-4 py-3 flex-row items-center justify-between border-b border-white/5">
      {/* বাম পাশ: ব্র্যান্ড লোগো অথবা পেজ টাইটেল */}
      {showBrand ? (
        <View className="flex-row items-center gap-2">
          <View className="bg-[#FF0000] px-2.5 py-1.5 rounded-lg items-center justify-center">
            <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
          </View>
          <Text className="text-white text-xl font-extrabold tracking-tight">
            Plaything
          </Text>
        </View>
      ) : (
        <Text className="text-white text-xl font-bold tracking-tight">
          {title}
        </Text>
      )}

      {/* ডান পাশ: অ্যাকশন বাটন */}
      <View className="flex-row items-center gap-1">
        {rightExtra}

        {onRefreshPress && (
          <TouchableOpacity
            onPress={onRefreshPress}
            disabled={isScanning}
            className="w-10 h-10 rounded-full items-center justify-center"
            activeOpacity={0.7}
          >
            {isScanning ? (
              <ActivityIndicator size="small" color="#FF0000" />
            ) : (
              <RefreshCw size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        )}

        {onSortPress && (
          <TouchableOpacity
            onPress={onSortPress}
            className="w-10 h-10 rounded-full items-center justify-center"
            activeOpacity={0.7}
          >
            <SlidersHorizontal size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {onSearchPress && (
          <TouchableOpacity
            onPress={onSearchPress}
            className="w-10 h-10 rounded-full items-center justify-center"
            activeOpacity={0.7}
          >
            <Search size={21} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
