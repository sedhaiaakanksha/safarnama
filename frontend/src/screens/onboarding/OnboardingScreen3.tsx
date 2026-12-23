import React from 'react';
import { View, Text, Image, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import OnboardingHeader from '../../components/OnboardingHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding3'>;

// Replace with your dark dusk mountain photo in src/assets/images/ when ready
const BG_IMAGE = require('../../assets/images/splashimage.jpg');

const OnboardingScreen3 = ({ navigation }: Props) => {
  const handleComplete = () => {
    navigation.replace('Login');
  };

  return (
    <View className="flex-1 bg-stone-950">
      <StatusBar barStyle="light-content" />

      {/* Full-Bleed Background Photo */}
      <Image
        source={BG_IMAGE}
        resizeMode="cover"
        className="absolute inset-0 h-full w-full"
      />

      {/* Dark Scrim Overlay for High-Contrast Outdoor Readability */}
      <View className="absolute inset-0 bg-black/55" />

      {/* Foreground Content */}
      <View className="flex-1 justify-between pb-9 pt-12">
        {/* Reusable Top Header (Dash 3 Active, Dark Theme) */}
        <OnboardingHeader
          activeStep={3}
          variant="dark"
          onSkip={handleComplete}
        />

        {/* Bottom Badge, Headline, Description & Get Started Pill */}
        <View className="px-6 ">
          {/* Status Pill Badge */}
          <View className="mb-4 flex-row items-center self-start rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
            <View className="mr-2 h-2 w-2 rounded-full bg-emerald-400" />
            <Text className="text-xs font-medium text-white/90">
              Offline maps & local AI
            </Text>
          </View>

          <Text className="mb-2.5 text-[28px] font-black uppercase leading-[33px] tracking-tight text-white">
            CONFIDENT{'\n'}OFF THE GRID
          </Text>

          <Text className="mb-6 text-[13.5px] leading-[20px] text-stone-200">
            Download routes, access guidance without signal, and stay prepared
            throughout your journey.
          </Text>

          <TouchableOpacity
            onPress={handleComplete}
            activeOpacity={0.85}
            className="w-full items-center justify-center rounded-full bg-white py-4"
          >
            <Text className="text-sm font-bold tracking-wide text-[#141414]">
              Get Started
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default OnboardingScreen3;
