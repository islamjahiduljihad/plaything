import { Platform, PermissionsAndroid, Linking } from 'react-native';

export type PermissionStatus = 'granted' | 'denied' | 'blocked';

export const checkStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') return true;

  const apiLevel = Number(Platform.Version);

  try {
    if (apiLevel >= 33) {
      // Android 13, 14, 15+
      return await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      );
    } else {
      // Android 12 এবং তার নিচে
      return await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      );
    }
  } catch (error) {
    console.warn('Permission check error:', error);
    return false;
  }
};

export const requestStoragePermission = async (): Promise<PermissionStatus> => {
  if (Platform.OS !== 'android') return 'granted';

  const apiLevel = Number(Platform.Version);

  try {
    const permission =
      apiLevel >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const result = await PermissionsAndroid.request(permission);

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      return 'granted';
    }
    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return 'blocked';
    }
    return 'denied';
  } catch (error) {
    console.warn('Permission request error:', error);
    return 'denied';
  }
};

export const openAppSettings = async (): Promise<void> => {
  try {
    await Linking.openSettings();
  } catch (error) {
    console.warn('Could not open app settings:', error);
  }
};
