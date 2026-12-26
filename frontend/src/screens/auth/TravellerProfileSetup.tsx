import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Camera, User } from 'lucide-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  registerTravellerApi,
  TravellerRegisterPayload,
  SelectedPhoto,
} from '../../api/auth.api';
import PrimaryButton from '../../components/PrimaryButton';

import { Image } from 'react-native'; // add Image to your react-native imports
import { launchImageLibrary } from 'react-native-image-picker';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'TravellerProfileSetup'
>;

const AGE_RANGES = ['18-25', '26-35', '36-45', '46-55', '56+'];

const EXPERIENCE_OPTIONS: {
  label: string;
  value: NonNullable<TravellerRegisterPayload['trekkingExperience']>;
}[] = [
  { label: 'First-timer', value: 'NONE' },
  { label: 'A few treks', value: 'SOME_DAY_HIKES' },
  { label: 'Seasoned', value: 'MULTI_DAY_TREKS' },
];

const FITNESS_OPTIONS: {
  title: string;
  subtitle: string;
  value: NonNullable<TravellerRegisterPayload['fitnessLevel']>;
}[] = [
  { title: 'Light', subtitle: '3–4 hrs/day · Gentle pace', value: 'BEGINNER' },
  {
    title: 'Moderate',
    subtitle: '5–6 hrs/day · Steady climbs',
    value: 'MODERATE',
  },
  { title: 'High', subtitle: '7+ hrs/day · Steep passes', value: 'ATHLETIC' },
];

const DIFFICULTY_OPTIONS: {
  label: string;
  value: NonNullable<TravellerRegisterPayload['preferredDifficulty']>;
}[] = [
  { label: 'Easy', value: 'EASY' },
  { label: 'Moderate', value: 'MODERATE' },
  { label: 'Challenging', value: 'CHALLENGING' },
];

const DURATION_OPTIONS: {
  label: string;
  value: NonNullable<TravellerRegisterPayload['timeDurability']>;
}[] = [
  { label: '1–3 days', value: 'DAYS_1_TO_3' },
  { label: '4–7 days', value: 'DAYS_4_TO_7' },
  { label: '8–14 days', value: 'DAYS_8_TO_14' },
  { label: '15+ days', value: 'DAYS_15_PLUS' },
];

const INTEREST_OPTIONS = [
  'High Passes',
  'Cultural Villages',
  'Alpine Lakes',
  'Forest Trails',
  'Hidden Spots',
  'Photography',
];

const TravellerProfileSetup = ({ navigation, route }: Props) => {
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);

  const handlePickPhoto = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    });

    if (result.didCancel) return;

    const asset = result.assets?.[0];
    if (!asset || !asset.uri) return;

    setPhoto({
      uri: asset.uri,
      type: asset.type,
      fileName: asset.fileName,
    });
  };
  const { name, email, phone, password } = route.params;

  const [ageRange, setAgeRange] = useState('26-35');
  const [trekkingExperience, setTrekkingExperience] =
    useState<NonNullable<TravellerRegisterPayload['trekkingExperience']>>(
      'SOME_DAY_HIKES',
    );
  const [fitnessLevel, setFitnessLevel] =
    useState<NonNullable<TravellerRegisterPayload['fitnessLevel']>>('MODERATE');
  const [preferredDifficulty, setPreferredDifficulty] =
    useState<NonNullable<TravellerRegisterPayload['preferredDifficulty']>>(
      'MODERATE',
    );
  const [timeDurability, setTimeDurability] =
    useState<NonNullable<TravellerRegisterPayload['timeDurability']>>(
      'DAYS_4_TO_7',
    );
  const [travelInterests, setTravelInterests] = useState<string[]>([
    'High Passes',
    'Cultural Villages',
    'Hidden Spots',
  ]);
  const [loading, setLoading] = useState(false);

  const toggleInterest = (interest: string) => {
    setTravelInterests(prev =>
      prev.includes(interest)
        ? prev.filter(item => item !== interest)
        : [...prev, interest],
    );
  };

  const submitRegistration = async (skipProfile: boolean) => {
    if (!skipProfile && travelInterests.length === 0) {
      Alert.alert(
        'Select an interest',
        'Please pick at least one travel interest or tap Skip.',
      );
      return;
    }

    try {
      setLoading(true);
      const payload: TravellerRegisterPayload = {
        name,
        email,
        phone,
        password,
        role: 'TRAVELLER',
        ...(!skipProfile && {
          ageRange,
          trekkingExperience,
          fitnessLevel,
          preferredDifficulty,
          timeDurability,
          travelInterests,
        }),
      };
      const { token, user } = await registerTravellerApi(payload);
      await AsyncStorage.setItem('safarnama_token', token);
      await AsyncStorage.setItem('safarnama_user', JSON.stringify(user));

      Alert.alert('Welcome to Safarnama!', `Account created for ${user.name}`);
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (error: any) {
      Alert.alert(
        'Registration failed',
        error?.message || 'Unable to create your account.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#E8E2D2]">
      <StatusBar barStyle="dark-content" />
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-5 pb-3 pt-12">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          className="h-9 w-9 items-center justify-center rounded-full bg-[#F5F2EA]"
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </TouchableOpacity>

        <Text className="text-[11px] font-bold tracking-widest text-stone-600">
          STEP 2 OF 2 · PROFILE
        </Text>

        <TouchableOpacity
          onPress={() => submitRegistration(true)}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Text className="text-xs font-bold text-[#141414]">Skip</Text>
        </TouchableOpacity>
      </View>

      {/* 100% Progress Bar */}
      <View className="mx-5 mb-2 h-1.5 overflow-hidden rounded-full bg-[#D5CEBC]">
        <View className="h-full w-full rounded-full bg-[#04788A]" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
      >
        <Text className="mt-2 text-2xl font-black text-[#141414]">
          Tell Us How You Trek
        </Text>
        <Text className="mt-1 text-xs leading-5 text-stone-600">
          A few quick preferences help us suggest trails that match your rhythm.
        </Text>

        {/* Optional Profile Photo Placeholder */}
        <View className="mt-5 flex-row items-center">
          {/* <TouchableOpacity
            onPress={() =>
              Alert.alert(
                'Profile Photo',
                'Photo picker will connect to your image upload endpoint.',
              )
            }
            activeOpacity={0.8}
            className="relative h-16 w-16 items-center justify-center rounded-full border border-[#D8D1C0] bg-[#F5F2EA]"
          >
            <User size={26} color="#78716C" />
            <View className="absolute -bottom-0.5 -right-0.5 h-6 w-6 items-center justify-center rounded-full bg-[#04788A]">
              <Camera size={12} color="#FFFFFF" />
            </View>
          </TouchableOpacity> */}
          {/* <View className="ml-3.5">
            <Text className="text-sm font-bold text-[#141414]">
              Profile photo
            </Text>
            <Text className="text-[11px] text-stone-500">
              Optional · Shown in group treks
            </Text>
          </View> */}

          <TouchableOpacity
            onPress={handlePickPhoto}
            activeOpacity={0.8}
            className="relative h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-[#D8D1C0] bg-[#F5F2EA]"
          >
            {photo ? (
              <Image source={{ uri: photo.uri }} className="h-full w-full" />
            ) : (
              <User size={26} color="#78716C" />
            )}
            <View className="absolute bottom-0 right-0 h-6 w-6 items-center justify-center rounded-full bg-[#04788A]">
              <Camera size={12} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Age Range */}
        <Text className="mt-6 mb-2 text-xs font-bold text-[#141414]">
          Age range
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {AGE_RANGES.map(range => {
            const active = ageRange === range;
            return (
              <TouchableOpacity
                key={range}
                onPress={() => setAgeRange(range)}
                className={`rounded-full border px-4 py-2 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-semibold text-[#141414]">
                  {range}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Trekking Experience */}
        <Text className="mt-6 text-xs font-bold text-[#141414]">
          Trekking experience
        </Text>
        <Text className="mb-2.5 text-[11px] text-stone-500">
          Helps us gauge multi-day trail familiarity.
        </Text>
        <View className="flex-row gap-2">
          {EXPERIENCE_OPTIONS.map(opt => {
            const active = trekkingExperience === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setTrekkingExperience(opt.value)}
                className={`flex-1 items-center rounded-full border py-2.5 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-semibold text-[#141414]">
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Fitness Level */}
        <Text className="mt-6 text-xs font-bold text-[#141414]">
          Fitness level
        </Text>
        <Text className="mb-2.5 text-[11px] text-stone-500">
          Pick the daily walking pace that feels comfortable.
        </Text>
        <View className="gap-2.5">
          {FITNESS_OPTIONS.map(opt => {
            const active = fitnessLevel === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setFitnessLevel(opt.value)}
                className={`flex-row items-center justify-between rounded-2xl border px-4 py-3.5 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-extrabold text-[#141414]">
                  {opt.title}
                </Text>
                <Text className="text-[11px] font-medium text-stone-700">
                  {opt.subtitle}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Preferred Difficulty */}
        <Text className="mt-6 mb-2.5 text-xs font-bold text-[#141414]">
          Preferred difficulty
        </Text>
        <View className="flex-row gap-2">
          {DIFFICULTY_OPTIONS.map(opt => {
            const active = preferredDifficulty === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setPreferredDifficulty(opt.value)}
                className={`flex-1 items-center rounded-full border py-2.5 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-semibold text-[#141414]">
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Preferred Travel Duration */}
        <Text className="mt-6 text-xs font-bold text-[#141414]">
          Preferred travel duration
        </Text>
        <Text className="mb-2.5 text-[11px] text-stone-500">
          Typical time you have for a single trek.
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {DURATION_OPTIONS.map(opt => {
            const active = timeDurability === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setTimeDurability(opt.value)}
                className={`w-[48.5%] items-center rounded-full border py-2.5 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-semibold text-[#141414]">
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Travel Interests (Multi-select) */}
        <Text className="mt-6 text-xs font-bold text-[#141414]">
          Travel interests
        </Text>
        <Text className="mb-2.5 text-[11px] text-stone-500">
          Select as many as you enjoy.
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {INTEREST_OPTIONS.map(interest => {
            const active = travelInterests.includes(interest);
            return (
              <TouchableOpacity
                key={interest}
                onPress={() => toggleInterest(interest)}
                className={`rounded-full border px-4 py-2 ${
                  active
                    ? 'border-[#9AC958] bg-[#BCE57A]'
                    : 'border-[#E2DFD5] bg-white'
                }`}
              >
                <Text className="text-xs font-semibold text-[#141414]">
                  {interest}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Disclaimer + Save CTA */}
        <View className="mt-7 rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] p-4">
          <Text className="mb-3.5 text-[11px] leading-4 text-stone-600">
            This information only personalises trail recommendations and does
            not constitute a medical fitness assessment.
          </Text>
          <PrimaryButton
            title="Save & Explore Nepal"
            onPress={() => submitRegistration(false)}
            loading={loading}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default TravellerProfileSetup;
