import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  ImageSourcePropType,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;

// Replace these with your 5 Nepal trail/mountain photos in src/assets/images/ when ready
const FILM_FRAMES: ImageSourcePropType[] = [
  require('../../assets/images/splashimage.jpg'),
  require('../../assets/images/splashimage.jpg'),
  require('../../assets/images/splashimage.jpg'),
  require('../../assets/images/splashimage.jpg'),
  require('../../assets/images/splashimage.jpg'),
];

const FilmStripRow = ({
  images,
  offsetClass = '',
}: {
  images: ImageSourcePropType[];
  offsetClass?: string;
}) => {
  const sprockets = Array.from({ length: 18 });

  return (
    <View className="w-[115%] -ml-[7%] bg-[#181818] py-1.5 shadow-sm">
      {/* Top Sprocket Holes */}
      <View className="mb-1.5 flex-row justify-around px-2">
        {sprockets.map((_, i) => (
          <View
            key={`top-${i}`}
            className=" h-1.5 w-2 rounded-[1px] bg-[#F7F5EE]"
          />
        ))}
      </View>

      {/* Photo Frames */}
      <View className={`flex-row gap-2.5 px-2 ${offsetClass}`}>
        {images.map((img, idx) => (
          <View
            key={idx}
            className="h-24 w-36 overflow-hidden rounded-sm bg-stone-800"
          >
            <Image source={img} resizeMode="cover" className="h-full w-full" />
          </View>
        ))}
      </View>

      {/* Bottom Sprocket Holes */}
      <View className="mt-1.5 flex-row justify-around px-2">
        {sprockets.map((_, i) => (
          <View
            key={`bot-${i}`}
            className="h-1.5 w-2 rounded-[1px] bg-[#F7F5EE]"
          />
        ))}
      </View>
    </View>
  );
};

const OnboardingScreen1 = ({ navigation }: Props) => {
  return (
    <View className="flex-1 justify-between bg-[#F7F5EE] pb-9 pt-12">
      <StatusBar barStyle="dark-content" />

      {/* Top Navigation Row: 3 Dashes + Skip */}
      <View className="flex-row items-center justify-between px-6">
        <View className="flex-row items-center gap-1.5">
          {/* Active Dash 1 */}
          <View className="h-1.5 w-6 rounded-full bg-[#04788A]" />
          {/* Inactive Dashes 2 & 3 */}
          <View className="h-1.5 w-2.5 rounded-full bg-[#D5D2C8]" />
          <View className="h-1.5 w-2.5 rounded-full bg-[#D5D2C8]" />
        </View>

        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          activeOpacity={0.7}
          className="py-1 pl-3"
        >
          <Text className="text-xs font-medium text-stone-600">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Headline */}
      <View className="mt-5 px-6">
        <Text className="text-[28px] font-black uppercase leading-[33px] tracking-tight text-[#141414]">
          UNCOVER{'\n'}HIDDEN NEPAL
        </Text>
      </View>

      {/* Angled Dual Film-Strip Gallery */}
      <View className="my-2 overflow-hidden py-4">
        <View className="-rotate-3 gap-3.5">
          <FilmStripRow images={FILM_FRAMES.slice(0, 3)} />
          <FilmStripRow images={FILM_FRAMES.slice(2, 5)} offsetClass="-ml-6" />
        </View>
      </View>

      {/* Bottom Description + Continue Pill CTA */}
      <View className="px-6">
        <Text className="mb-6 text-[13.5px] leading-[20px] text-stone-700">
          Explore Himalayan passes, quiet valleys, and lesser-known local places
          shared by communities across Nepal.
        </Text>

        <TouchableOpacity
          onPress={() => {
            // Next step: will advance to Onboarding Screen 2
          }}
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

export default OnboardingScreen1;
