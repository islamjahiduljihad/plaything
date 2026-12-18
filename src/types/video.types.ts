export interface VideoItem {
  id: string;
  title: string;
  path: string;
  uri: string;
  folderName: string;
  folderPath: string;
  size: number; // bytes
  duration: number; // seconds
  dateModified: number; // timestamp (ms)
  thumbnail?: string;
}

export interface FolderItem {
  name: string;
  path: string;
  videoCount: number;
  totalSize: number;
  thumbnail?: string;
  videos: VideoItem[];
}

export interface WatchProgress {
  position: number; // seconds
  duration: number; // seconds
  lastWatched: number; // timestamp
}

export type FolderViewMode = 'grid' | 'list';
export type SortBy = 'date' | 'name' | 'size' | 'duration';
export type SortOrder = 'asc' | 'desc';
export type ThemeMode = 'dark' | 'light' | 'system';

export type RootStackParamList = {
  MainTabs: undefined;
  FolderVideos: { folderName: string; folderPath: string };
  Player: { video: VideoItem; playlist?: VideoItem[] };
  Search: undefined;
};
