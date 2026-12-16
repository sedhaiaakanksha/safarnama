import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  StatusBar,
  TouchableOpacity,
} from 'react-native';

import {
  NativeStackHeaderBackProps,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';
import OnboardingScreen1 from './OnboardingScreen1';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const SplashScreen = ({ navigation }: Props) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // const timer = setTimeout(() => {
    //   navigation.replace('Onboarding1');
    // }, 7800);

    // return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, navigation]);
  return (
    <View className="flex-1 justify-between">
      <Image
        source={require('../../assets/images/splashimage.jpg')}
        resizeMode="cover"
        className="absolute inset-0 h-full w-full"
      />
      <StatusBar barStyle="dark-content" />
      <View className="mt-12 flex-row justify-end px-5">
        <TouchableOpacity
          onPress={() => navigation.replace('Onboarding1')}
          activeOpacity={0.75}
          className="h-10 w-10 items-justify-center rounded-full border border-slate-300/60 bg-blue-300"
        >
          <Text className="text-xl  ml-[6] font-bold text-slate-900 ">→</Text>
        </TouchableOpacity>
      </View>
      <Animated.View
        style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}
        className="mt-[-350] items-center px-5"
      >
        <Animated.Image
          source={require('../../assets/images/logo.png')}
          resizeMode="contain"
          className="h-80 mt-[-50] w-[100%]"
        />
        <Text className="mt-[-35] text-center text-[10px] font-bold tracking-[2px] text-slate-800 ">
          OFFLINE TREKKING COMPANION. NEPAL
        </Text>
      </Animated.View>
      <View className="items-center bg-slate-950/50 pb-11 pt-10">
        <Text className="text-[10px] font-bold tracking-[2.2px] text-slate-200">
          PREPARING OFFLINE MAPS....
        </Text>
      </View>
    </View>
  );
};

export default SplashScreen;
