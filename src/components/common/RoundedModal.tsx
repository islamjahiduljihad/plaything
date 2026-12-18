import React from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import { X } from 'lucide-react-native';

interface RoundedModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const RoundedModal: React.FC<RoundedModalProps> = ({
  visible,
  onClose,
  title,
  children,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable onPress={onClose} className="flex-1 justify-end bg-black/70">
        <Pressable
          onPress={e => e.stopPropagation()}
          className="bg-[#1E1E1E] rounded-t-[28px] px-5 pt-3 pb-8 border-t border-white/10"
        >
          {/* ড্র্যাগ হ্যান্ডেল বার */}
          <View className="items-center mb-3">
            <View className="w-10 h-1.5 rounded-full bg-white/25" />
          </View>

          {title && (
            <View className="flex-row items-center justify-between mb-4 pb-3 border-b border-white/10">
              <Text
                className="text-white text-base font-bold flex-1 pr-3"
                numberOfLines={1}
              >
                {title}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-white/10 items-center justify-center"
                activeOpacity={0.7}
              >
                <X size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
};
