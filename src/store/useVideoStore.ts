import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FolderItem,
  SortBy,
  SortOrder,
  VideoItem,
  WatchProgress,
} from '../types/video.types';
import { scanAllVideos } from '../services/videoScanner';

interface VideoState {
  videos: VideoItem[];
  folders: FolderItem[];
  isScanning: boolean;
  hasPermission: boolean;
  searchQuery: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
  watchProgress: Record<string, WatchProgress>;
  thumbnailCache: Record<string, string>;
  durationCache: Record<string, number>;
  likedVideos: Record<string, boolean>;

  setHasPermission: (granted: boolean) => void;
  scanDeviceVideos: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: SortBy) => void;
  setSortOrder: (order: SortOrder) => void;
  updateWatchProgress: (
    videoId: string,
    position: number,
    duration: number,
  ) => void;
  setThumbnail: (videoId: string, thumbnailPath: string) => void;
  setVideoDuration: (videoId: string, duration: number) => void;
  toggleLikeVideo: (videoId: string, forceLike?: boolean) => void;
  clearWatchHistory: () => void;
  getSortedVideos: (list?: VideoItem[]) => VideoItem[];
}

export const useVideoStore = create<VideoState>()(
  persist(
    (set, get) => ({
      videos: [],
      folders: [],
      isScanning: false,
      hasPermission: false,
      searchQuery: '',
      sortBy: 'date',
      sortOrder: 'desc',
      watchProgress: {},
      thumbnailCache: {},
      durationCache: {},
      likedVideos: {},

      setHasPermission: granted => set({ hasPermission: granted }),

      scanDeviceVideos: async () => {
        if (get().isScanning) return;
        set({ isScanning: true });
        try {
          const { videos, folders } = await scanAllVideos();
          const { thumbnailCache, durationCache } = get();

          const hydratedVideos = videos.map(v => ({
            ...v,
            thumbnail: thumbnailCache[v.id] || v.thumbnail,
            duration: durationCache[v.id] || v.duration,
          }));

          const hydratedFolders = folders.map(f => ({
            ...f,
            thumbnail: thumbnailCache[f.videos?.[0]?.id] || f.thumbnail,
            videos: (f.videos || []).map(v => ({
              ...v,
              thumbnail: thumbnailCache[v.id] || v.thumbnail,
              duration: durationCache[v.id] || v.duration,
            })),
          }));

          set({
            videos: hydratedVideos,
            folders: hydratedFolders,
            isScanning: false,
          });
        } catch (error) {
          console.warn('Video scan failed:', error);
          set({ isScanning: false });
        }
      },

      setSearchQuery: searchQuery => set({ searchQuery }),
      setSortBy: sortBy => set({ sortBy }),
      setSortOrder: sortOrder => set({ sortOrder }),

      updateWatchProgress: (videoId, position, duration) =>
        set(state => ({
          watchProgress: {
            ...state.watchProgress,
            [videoId]: {
              position,
              duration,
              lastWatched: Date.now(),
            },
          },
          durationCache:
            duration > 0
              ? { ...state.durationCache, [videoId]: duration }
              : state.durationCache,
        })),

      setThumbnail: (videoId, thumbnailPath) =>
        set(state => ({
          thumbnailCache: {
            ...state.thumbnailCache,
            [videoId]: thumbnailPath,
          },
        })),

      setVideoDuration: (videoId, duration) =>
        set(state => ({
          durationCache: {
            ...state.durationCache,
            [videoId]: duration,
          },
        })),

      toggleLikeVideo: (videoId, forceLike) =>
        set(state => {
          const current = !!state.likedVideos?.[videoId];
          const nextValue =
            typeof forceLike === 'boolean' ? forceLike : !current;
          return {
            likedVideos: {
              ...state.likedVideos,
              [videoId]: nextValue,
            },
          };
        }),

      clearWatchHistory: () => set({ watchProgress: {} }),

      getSortedVideos: list => {
        const { videos, sortBy, sortOrder } = get();
        const target = [...(list ?? videos ?? [])];

        target.sort((a, b) => {
          let comparison = 0;
          if (sortBy === 'date') {
            comparison = (a.dateModified || 0) - (b.dateModified || 0);
          } else if (sortBy === 'name') {
            comparison = (a.title || '').localeCompare(b.title || '');
          } else if (sortBy === 'size') {
            comparison = (a.size || 0) - (b.size || 0);
          } else if (sortBy === 'duration') {
            comparison = (a.duration || 0) - (b.duration || 0);
          }

          return sortOrder === 'asc' ? comparison : -comparison;
        });

        return target;
      },
    }),
    {
      name: 'plaything-video-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        watchProgress: state.watchProgress,
        thumbnailCache: state.thumbnailCache,
        durationCache: state.durationCache,
        likedVideos: state.likedVideos,
        sortBy: state.sortBy,
        sortOrder: state.sortOrder,
      }),
    },
  ),
);
