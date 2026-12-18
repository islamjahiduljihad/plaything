import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FolderViewMode, ThemeMode } from '../types/video.types';

interface SettingsState {
  folderViewMode: FolderViewMode;
  themeMode: ThemeMode;
  autoPlayNext: boolean;
  rememberPlaybackPosition: boolean;
  doubleTapSeekSeconds: number;
  defaultPlaybackSpeed: number;
  gestureVolumeEnabled: boolean;
  gestureBrightnessEnabled: boolean;

  setFolderViewMode: (mode: FolderViewMode) => void;
  toggleFolderViewMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setAutoPlayNext: (val: boolean) => void;
  setRememberPlaybackPosition: (val: boolean) => void;
  setDoubleTapSeekSeconds: (sec: number) => void;
  setDefaultPlaybackSpeed: (speed: number) => void;
  setGestureVolumeEnabled: (val: boolean) => void;
  setGestureBrightnessEnabled: (val: boolean) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS = {
  folderViewMode: 'grid' as FolderViewMode,
  themeMode: 'dark' as ThemeMode,
  autoPlayNext: true,
  rememberPlaybackPosition: true,
  doubleTapSeekSeconds: 10,
  defaultPlaybackSpeed: 1.0,
  gestureVolumeEnabled: true,
  gestureBrightnessEnabled: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      ...DEFAULT_SETTINGS,

      setFolderViewMode: folderViewMode => set({ folderViewMode }),
      toggleFolderViewMode: () =>
        set(state => ({
          folderViewMode: state.folderViewMode === 'grid' ? 'list' : 'grid',
        })),
      setThemeMode: themeMode => set({ themeMode }),
      setAutoPlayNext: autoPlayNext => set({ autoPlayNext }),
      setRememberPlaybackPosition: rememberPlaybackPosition =>
        set({ rememberPlaybackPosition }),
      setDoubleTapSeekSeconds: doubleTapSeekSeconds =>
        set({ doubleTapSeekSeconds }),
      setDefaultPlaybackSpeed: defaultPlaybackSpeed =>
        set({ defaultPlaybackSpeed }),
      setGestureVolumeEnabled: gestureVolumeEnabled =>
        set({ gestureVolumeEnabled }),
      setGestureBrightnessEnabled: gestureBrightnessEnabled =>
        set({ gestureBrightnessEnabled }),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'plaything-settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
