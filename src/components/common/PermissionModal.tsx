import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { FolderOpen, Settings, ShieldAlert } from 'lucide-react-native';

interface PermissionModalProps {
  visible: boolean;
  isBlocked: boolean;
  onRequestPermission: () => void;
  onOpenSettings: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  visible,
  isBlocked,
  onRequestPermission,
  onOpenSettings,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 bg-black/80 items-center justify-center px-6">
        <View className="w-full bg-[#1C1C1C] rounded-[28px] p-6 border border-white/10 items-center">
          {/* আইকন ব্যাজ */}
          <View className="w-16 h-16 rounded-full bg-[#FF0000]/15 items-center justify-center mb-4">
            {isBlocked ? (
              <ShieldAlert size={32} color="#FF0000" />
            ) : (
              <FolderOpen size={32} color="#FF0000" />
            )}
          </View>

          <Text className="text-white text-xl font-bold text-center mb-2">
            {isBlocked ? 'সেটিংস থেকে পারমিশন দিন' : 'স্টোরেজ পারমিশন প্রয়োজন'}
          </Text>

          <Text className="text-[#AAAAAA] text-sm text-center leading-5 mb-6">
            {isBlocked
              ? 'আপনি পারমিশন বন্ধ করে রেখেছেন। ফোনের সব ভিডিও দেখার জন্য অ্যাপ সেটিংস থেকে Storage / Videos পারমিশন চালু করে দিন।'
              : 'Plaything আপনার ফোনের সব অফলাইন ভিডিও ও ফোল্ডার স্ক্যান করে YouTube স্টাইলে দেখানোর জন্য স্টোরেজ এক্সেস চায়।'}
          </Text>

          <TouchableOpacity
            onPress={isBlocked ? onOpenSettings : onRequestPermission}
            activeOpacity={0.85}
            className="w-full bg-[#FF0000] py-3.5 rounded-full flex-row items-center justify-center gap-2"
          >
            {isBlocked && <Settings size={18} color="#FFFFFF" />}
            <Text className="text-white font-bold text-base">
              {isBlocked ? 'অ্যাপ সেটিংস ওপেন করুন' : 'পারমিশন দিন (Allow)'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
