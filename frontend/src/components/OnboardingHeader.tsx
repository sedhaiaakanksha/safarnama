import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

type Props = {
  activeStep: 1 | 2 | 3;
  onSkip: () => void;
  variant?: 'light' | 'dark';
};

const OnboardingHeader = ({ activeStep, onSkip, variant = 'light' }: Props) => {
  const steps = [1, 2, 3];
  const isDark = variant === 'dark';

  return (
    <View className="flex-row items-center justify-between px-6">
      {/* 3 Progress Dashes */}
      <View className="flex-row items-center gap-1.5">
        {steps.map(step => {
          const isActive = step === activeStep;

          const dashStyle = isActive
            ? isDark
              ? 'w-6 bg-white'
              : 'w-6 bg-[#04788A]'
            : isDark
            ? 'w-2.5 bg-white/40'
            : 'w-2.5 bg-[#D5D2C8]';

          return (
            <View key={step} className={`h-1.5 rounded-full ${dashStyle}`} />
          );
        })}
      </View>

      {/* Skip Button */}
      <TouchableOpacity
        onPress={onSkip}
        activeOpacity={0.7}
        className="py-1 pl-3"
      >
        <Text
          className={`text-xs font-medium ${
            isDark ? 'text-white/90' : 'text-stone-600'
          }`}
        >
          Skip
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default OnboardingHeader;
