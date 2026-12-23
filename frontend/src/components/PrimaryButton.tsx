import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  rightIcon?: React.ReactNode;
};

const PrimaryButton = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  rightIcon,
}: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      className={`w-full flex-row items-center justify-center rounded-full bg-[#04788A] py-4 ${
        disabled || loading ? 'opacity-60' : ''
      }`}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <View className="flex-row items-center">
          <Text className="text-sm font-bold tracking-wide text-white">
            {title}
          </Text>
          {rightIcon && <View className="ml-2">{rightIcon}</View>}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default PrimaryButton;
