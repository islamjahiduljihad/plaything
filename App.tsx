/* eslint-disable react-native/no-inline-styles */
import './global.css';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, AppStateStatus, StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { PermissionModal } from './src/components/common/PermissionModal';
import {
  checkStoragePermission,
  openAppSettings,
  requestStoragePermission,
} from './src/services/permissionService';
import { useVideoStore } from './src/store/useVideoStore';

const PlaythingTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0F0F0F',
    card: '#0F0F0F',
    text: '#FFFFFF',
    border: 'rgba(255,255,255,0.08)',
    primary: '#FF0000',
  },
};

export default function App() {
  const { setHasPermission, scanDeviceVideos } = useVideoStore();
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isPermissionBlocked, setIsPermissionBlocked] = useState(false);

  const verifyPermission = useCallback(async () => {
    const granted = await checkStoragePermission();
    setHasPermission(granted);

    if (granted) {
      setShowPermissionModal(false);
      setIsPermissionBlocked(false);
      scanDeviceVideos();
    } else {
      setShowPermissionModal(true);
    }
  }, [setHasPermission, scanDeviceVideos]);

  useEffect(() => {
    verifyPermission();

    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          verifyPermission();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [verifyPermission]);

  const handleRequestPermission = async () => {
    const status = await requestStoragePermission();
    if (status === 'granted') {
      setHasPermission(true);
      setShowPermissionModal(false);
      setIsPermissionBlocked(false);
      scanDeviceVideos();
    } else if (status === 'blocked') {
      setIsPermissionBlocked(true);
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0F0F0F' }}>
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#0F0F0F"
          translucent={false}
        />

        <NavigationContainer theme={PlaythingTheme}>
          <RootNavigator />
        </NavigationContainer>

        <PermissionModal
          visible={showPermissionModal}
          isBlocked={isPermissionBlocked}
          onRequestPermission={handleRequestPermission}
          onOpenSettings={openAppSettings}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
