import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

type Props = TextInputProps & {
  label: string;
  leftIcon?: React.ReactNode;
  rightLabel?: string;
  onRightLabelPress?: () => void;
  isPassword?: boolean;
};

const AppInput = ({
  label,
  leftIcon,
  rightLabel,
  onRightLabelPress,
  isPassword = false,
  ...inputProps
}: Props) => {
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View className="mb-4">
      {/* Label + Optional Right Action (e.g. Forgot password?) */}
      <View className="mb-1.5 flex-row items-center justify-between px-1">
        <Text className="text-xs font-semibold text-[#1E1E1E]">{label}</Text>
        {rightLabel && (
          <TouchableOpacity onPress={onRightLabelPress} activeOpacity={0.7}>
            <Text className="text-xs font-semibold text-[#04788A]">
              {rightLabel}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Rounded White Input Pill */}
      <View className="flex-row items-center rounded-full border border-[#E2DFD5] bg-white px-4 py-3">
        {leftIcon && <View className="mr-2.5">{leftIcon}</View>}

        <TextInput
          placeholderTextColor="#9CA3AF"
          secureTextEntry={hidden}
          autoCapitalize="none"
          className="flex-1 p-0 text-sm text-[#141414]"
          {...inputProps}
        />

        {isPassword && (
          <TouchableOpacity
            onPress={() => setHidden(prev => !prev)}
            activeOpacity={0.7}
            className="pl-2"
          >
            {hidden ? (
              <Eye size={18} color="#6B7280" strokeWidth={1.8} />
            ) : (
              <EyeOff size={18} color="#6B7280" strokeWidth={1.8} />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default AppInput;
