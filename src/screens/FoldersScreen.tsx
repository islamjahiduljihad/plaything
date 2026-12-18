/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FolderOpen, LayoutGrid, List } from 'lucide-react-native';
import { FolderItem, RootStackParamList } from '../types/video.types';
import { useVideoStore } from '../store/useVideoStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Header } from '../components/common/Header';
import { FolderGridCard } from '../components/folder/FolderGridCard';
import { FolderListItem } from '../components/folder/FolderListItem';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export const FoldersScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const { folders, isScanning, scanDeviceVideos } = useVideoStore();
  const { folderViewMode, toggleFolderViewMode } = useSettingsStore();

  const handleOpenFolder = (folder: FolderItem) => {
    navigation.navigate('FolderVideos', {
      folderName: folder.name,
      folderPath: folder.path,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F0F0F]" edges={['top']}>
      <Header
        showBrand={false}
        title={`Folder (${folders.length})`}
        isScanning={isScanning}
        onRefreshPress={scanDeviceVideos}
        onSearchPress={() => navigation.navigate('Search')}
        rightExtra={
          <TouchableOpacity
            onPress={toggleFolderViewMode}
            activeOpacity={0.7}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            {folderViewMode === 'grid' ? (
              <List size={21} color="#FFFFFF" />
            ) : (
              <LayoutGrid size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        }
      />

      <FlatList
        key={folderViewMode}
        data={folders}
        numColumns={folderViewMode === 'grid' ? 2 : 1}
        keyExtractor={item => item.path}
        renderItem={({ item }) =>
          folderViewMode === 'grid' ? (
            <FolderGridCard folder={item} onPress={handleOpenFolder} />
          ) : (
            <FolderListItem folder={item} onPress={handleOpenFolder} />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={isScanning}
            onRefresh={scanDeviceVideos}
            tintColor="#FF0000"
            colors={['#FF0000']}
            progressBackgroundColor="#1E1E1E"
          />
        }
        contentContainerStyle={{
          padding: folderViewMode === 'grid' ? 8 : 0,
          paddingBottom: 24,
        }}
        ListEmptyComponent={
          !isScanning ? (
            <View className="flex-1 items-center justify-center pt-28 px-8">
              <FolderOpen size={48} color="#444444" />
              <Text className="text-white text-base font-bold mt-4">
                No video folder found
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};
