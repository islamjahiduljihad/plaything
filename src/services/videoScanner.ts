import RNFS from 'react-native-fs';
import { createThumbnail } from 'react-native-create-thumbnail';
import { FolderItem, VideoItem } from '../types/video.types';
import { cleanVideoTitle } from '../utils/formatters';

const VIDEO_EXTENSIONS = new Set([
  '.mp4',
  '.mkv',
  '.webm',
  '.avi',
  '.mov',
  '.3gp',
  '.flv',
  '.m4v',
  '.ts',
]);

const IGNORED_DIRS = new Set([
  'Android',
  '.thumbnails',
  '.cache',
  'cache',
  'LOST.DIR',
]);

const isVideoFile = (fileName: string): boolean => {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1) return false;
  const ext = fileName.slice(dotIndex).toLowerCase();
  return VIDEO_EXTENSIONS.has(ext);
};

const scanDirectory = async (
  dirPath: string,
  results: VideoItem[],
  depth = 0,
): Promise<void> => {
  if (depth > 6) return; // অতিরিক্ত নেস্টেড ফোল্ডার এড়াতে

  try {
    const items = await RNFS.readDir(dirPath);

    for (const item of items) {
      if (item.name.startsWith('.')) continue;

      if (item.isDirectory()) {
        if (IGNORED_DIRS.has(item.name)) continue;
        await scanDirectory(item.path, results, depth + 1);
      } else if (item.isFile() && isVideoFile(item.name)) {
        // 50KB এর কম ফাইল (করপ্টেড/টেম্প) বাদ দেওয়া হলো
        if (item.size < 50 * 1024) continue;

        const pathParts = item.path.split('/');
        const folderName =
          pathParts[pathParts.length - 2] || 'Internal Storage';
        const folderPath = pathParts.slice(0, -1).join('/');

        results.push({
          id: item.path,
          title: cleanVideoTitle(item.name),
          path: item.path,
          uri: `file://${item.path}`,
          folderName,
          folderPath,
          size: item.size,
          duration: 0, // প্লেয়ার বা থাম্বনেইল থেকে আপডেট হবে
          dateModified: item.mtime
            ? new Date(item.mtime).getTime()
            : Date.now(),
        });
      }
    }
  } catch {
    // যেসব সিস্টেম ফোল্ডারে এক্সেস নেই সেগুলো চুপচাপ স্কিপ করবে
  }
};

export const scanAllVideos = async (): Promise<{
  videos: VideoItem[];
  folders: FolderItem[];
}> => {
  const rootPath = RNFS.ExternalStorageDirectoryPath;
  const videos: VideoItem[] = [];

  if (rootPath) {
    await scanDirectory(rootPath, videos);
  }

  // নতুন ভিডিওগুলো সবার উপরে দেখাবে
  videos.sort((a, b) => b.dateModified - a.dateModified);

  // ফোল্ডার অনুযায়ী গ্রুপ করা
  const folderMap = new Map<string, FolderItem>();

  for (const video of videos) {
    const existing = folderMap.get(video.folderPath);
    if (existing) {
      existing.videoCount += 1;
      existing.totalSize += video.size;
      existing.videos.push(video);
    } else {
      folderMap.set(video.folderPath, {
        name: video.folderName,
        path: video.folderPath,
        videoCount: 1,
        totalSize: video.size,
        thumbnail: video.thumbnail,
        videos: [video],
      });
    }
  }

  const folders = Array.from(folderMap.values()).sort(
    (a, b) => b.videoCount - a.videoCount,
  );

  return { videos, folders };
};

export const generateVideoThumbnail = async (
  videoUri: string,
): Promise<string | null> => {
  try {
    const response = await createThumbnail({
      url: videoUri,
      timeStamp: 2000, // ২ সেকেন্ডের ফ্রেম নেবে
      format: 'jpeg',
    });
    return response.path;
  } catch {
    return null;
  }
};
