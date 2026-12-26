import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  ArrowRight,
  User,
  AtSign,
  Phone,
  Lock,
  Footprints,
  CheckCircle2,
} from 'lucide-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import AppInput from '../../components/AppInput';
import PrimaryButton from '../../components/PrimaryButton';
import { useState } from 'react';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'TravellerRegistration'
>;

const HERO_IMAGE = require('../../assets/images/splashimage.jpg');

const TravellerRegistrationScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleNextStep = () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim().replace(/\s+/g, '');

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
      Alert.alert('Missing details', 'Please fill in all required fields.');
      return;
    }

    if (password.length < 8 || !/\d/.test(password)) {
      Alert.alert(
        'Weak password',
        'Password must be at least 8 characters and include at least one number.',
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    navigation.navigate('TravellerProfileSetup', {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      password,
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-[#E8E2D2]"
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Top Mountain Hero Header */}
        <View className="relative h-52 w-full bg-stone-900">
          <Image
            source={HERO_IMAGE}
            className="h-full w-full"
            resizeMode="cover"
          />
          <View className="absolute inset-0 bg-black/35" />

          {/* Back Button + Step Pill */}
          <View className="absolute left-5 right-5 top-11 flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
              className="h-9 w-9 items-center justify-center rounded-full bg-white/90"
            >
              <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
            </TouchableOpacity>

            <View className="rounded-full bg-black/65 px-3.5 py-1.5">
              <Text className="text-[10px] font-bold tracking-widest text-white">
                STEP 1 OF 2 · ACCOUNT
              </Text>
            </View>
          </View>

          {/* Bottom-Left Tagline */}
          <View className="absolute bottom-8 left-5 flex-row items-center">
            <Footprints size={14} color="#FFFFFF" strokeWidth={2.2} />
            <Text className="ml-1.5 text-xs font-semibold text-white">
              Start your Nepal trail profile
            </Text>
          </View>
        </View>

        {/* Overlapping Cream Sheet */}
        <View className="-mt-5 flex-1 rounded-t-[28px] bg-[#E8E2D2] px-6 pb-8 pt-5">
          {/* 50% Progress Bar */}
          <View className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#D5CEBC]">
            <View className="h-full w-1/2 rounded-full bg-[#04788A]" />
          </View>

          <Text className="text-2xl font-black text-[#141414]">
            Join Safarnama
          </Text>
          <Text className="mt-1 mb-5 text-xs leading-5 text-stone-600">
            Create your traveller account for personalised treks and offline
            trail packs.
          </Text>

          <AppInput
            label="Full name"
            placeholder="Aarav Shrestha"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            leftIcon={<User size={16} color="#9CA3AF" />}
          />

          <AppInput
            label="Email address"
            placeholder="aarav@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            leftIcon={<AtSign size={16} color="#9CA3AF" />}
          />

          <AppInput
            label="Phone number"
            placeholder="+977 9841000000"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon={<Phone size={16} color="#9CA3AF" />}
          />

          <AppInput
            label="Password"
            placeholder="At least 8 characters"
            value={password}
            onChangeText={setPassword}
            isPassword
            leftIcon={<Lock size={16} color="#9CA3AF" />}
          />
          <Text className="-mt-2.5 mb-3.5 px-1 text-[11px] text-stone-500">
            Use at least 8 characters with one number.
          </Text>

          <AppInput
            label="Confirm password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword
            leftIcon={<Lock size={16} color="#9CA3AF" />}
          />

          <View className="mt-2">
            <PrimaryButton
              title="Create Account"
              rightIcon={
                <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.2} />
              }
              onPress={handleNextStep}
            />
          </View>

          {/* Sign in Link */}
          <View className="mt-5 flex-row items-center justify-center">
            <Text className="text-xs text-stone-600">
              Already have an account?{' '}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text className="text-xs font-bold text-[#04788A] underline">
                Sign in
              </Text>
            </TouchableOpacity>
          </View>

          {/* Offline Maps Notice */}
          <View className="mt-5 flex-row items-center rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] p-3.5">
            <CheckCircle2 size={18} color="#04788A" strokeWidth={2.2} />
            <Text className="ml-2.5 flex-1 text-[11px] leading-4 text-stone-600">
              Offline maps already saved on this device remain accessible
              without signing in.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default TravellerRegistrationScreen;
