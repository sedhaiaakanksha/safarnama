import React from 'react';
import { View, Text, Image, TouchableOpacity, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import OnboardingHeader from '../../components/OnboardingHeader';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding2'>;

// Replace with your exported Figma photos in src/assets/images/ when ready
const MAIN_PHOTO = require('../../assets/images/splashimage.jpg');
const INSET_PHOTO = require('../../assets/images/splashimage.jpg');

const OnboardingScreen2 = ({ navigation }: Props) => {
  return (
    <View className="flex-1 justify-between bg-[#F7F5EE] pb-9 pt-12">
      <StatusBar barStyle="dark-content" />

      {/* Reusable Top Header (Dash 2 Active, Light Theme) */}
      <OnboardingHeader
        activeStep={2}
        onSkip={() => navigation.replace('Login')}
      />

      {/* Center Overlapping Photo Collage */}
      <View className="my-2 px-6">
        {/* Main Large Vertical Photo (Left-Aligned) */}
        <View className="h-72 w-[74%] overflow-hidden rounded-xl bg-stone-300 shadow-sm">
          <Image
            source={MAIN_PHOTO}
            resizeMode="cover"
            className="h-full w-full"
          />
        </View>

        {/* Smaller Overlapping Square Photo (Bottom-Right) */}
        <View className="-mt-24 h-36 w-36 self-end overflow-hidden rounded-xl border-4 border-[#F7F5EE] bg-stone-300 shadow-md">
          <Image
            source={INSET_PHOTO}
            resizeMode="cover"
            className="h-full w-full"
          />
        </View>
      </View>

      {/* Bottom Headline, Description & Continue Button */}
      <View className="px-6">
        <Text className="mb-2.5 text-[26px] font-black uppercase leading-[31px] tracking-tight text-[#141414]">
          TREKS MATCHED{'\n'}TO YOUR PACE
        </Text>

        <Text className="mb-6 text-[13.5px] leading-[20px] text-stone-700">
          Plan day-by-day itineraries and receive recommendations tailored to
          your fitness, experience, and schedule.
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Onboarding3')}
          activeOpacity={0.85}
          className="w-full items-center justify-center rounded-full bg-[#04788A] py-4"
        >
          <Text className="text-sm font-bold tracking-wide text-white">
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OnboardingScreen2;
