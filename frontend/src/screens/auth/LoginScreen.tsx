import React, { useState } from 'react';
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

import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  Lock,
  Mountain,
  IdCard,
  CheckCircle2,
} from 'lucide-react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginApi } from '../../api/auth.api';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import AppInput from '../../components/AppInput';
import PrimaryButton from '../../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const HERO_IMAGE = require('../../assets/images/splashimage.jpg');

const LoginScreen = ({ navigation }: Props) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const trimmed = identifier.trim();
    if (!trimmed || !password) {
      Alert.alert(
        'Missing details',
        'Please enter your email or phone number and password.',
      );
      return;
    }

    try {
      setLoading(true);

      setLoading(true);
      const { token, user } = await loginApi(trimmed, password);

      await AsyncStorage.setItem('safarnama_token', token);
      await AsyncStorage.setItem('safarnama_user', JSON.stringify(user));

      if (user.role === 'ADMIN') {
        navigation.replace('AdminDashboard');
      } else if (user.role === 'GUIDE') {
        Alert.alert('Welcome Guide', `Signed in as ${user.name}`);
      } else {
        Alert.alert('Welcome to Safarnama', `Signed in as ${user.name}`);
      }
    } catch (error: any) {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        'Unable to sign in. Please check your credentials.';
      Alert.alert('Sign in failed', message);
    } finally {
      setLoading(false);
    }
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
        <View className="relative h-56 w-full bg-stone-900">
          <Image
            source={HERO_IMAGE}
            resizeMode="cover"
            className="h-full w-full"
          />
          <View className="absolute inset-0 bg-black/35" />

          {/* Top Bar: Circular Back Button + SAFARNAMA • NEPAL Pill */}
          <View className="absolute left-5 right-5 top-11 flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() =>
                navigation.canGoBack()
                  ? navigation.goBack()
                  : navigation.replace('Onboarding1')
              }
              activeOpacity={0.8}
              className="h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
            >
              <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
            </TouchableOpacity>

            <View className="rounded-full bg-black/65 px-3.5 py-1.5">
              <Text className="text-[10px] font-bold tracking-widest text-white">
                SAFARNAMA • NEPAL
              </Text>
            </View>
          </View>

          {/* Bottom-Left Hero Tagline */}
          <View className="absolute bottom-8 left-5 flex-row items-center">
            <Mountain size={14} color="#FFFFFF" strokeWidth={2} />
            <Text className="ml-1.5 text-xs font-medium text-white/95">
              Trail & Offline Map Sync
            </Text>
          </View>
        </View>

        {/* Overlapping Warm Cream Auth Sheet */}
        <View className="-mt-5 flex-1 rounded-t-[28px] bg-[#E8E2D2] px-6 pb-8 pt-5">
          {/* Sign in / Create account Segmented Switch */}
          <View className="mb-5 flex-row rounded-full border border-[#D8D1C0] bg-[#DFD8C6] p-1">
            <View className="flex-1 items-center rounded-full bg-white py-2 shadow-sm">
              <Text className="text-xs font-bold text-[#141414]">Sign in</Text>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('TravellerRegistration')}
              activeOpacity={0.75}
              className="flex-1 items-center rounded-full py-2"
            >
              <Text className="text-xs font-semibold text-stone-600">
                Create account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Heading */}
          <Text className="text-[26px] font-black tracking-tight text-[#141414]">
            Welcome Back
          </Text>
          <Text className="mb-5 mt-1 text-xs leading-[18px] text-stone-700">
            Sign in to sync your saved treks, group plans, and offline trail
            maps.
          </Text>

          {/* Identifier & Password Fields */}
          <AppInput
            label="Email or phone number"
            leftIcon={<AtSign size={17} color="#78716C" strokeWidth={1.8} />}
            placeholder="aarav@example.com or +977 98..."
            keyboardType="email-address"
            value={identifier}
            onChangeText={setIdentifier}
          />

          <AppInput
            label="Password"
            leftIcon={<Lock size={17} color="#78716C" strokeWidth={1.8} />}
            placeholder="Enter your password"
            rightLabel="Forgot password?"
            onRightLabelPress={() =>
              Alert.alert(
                'Reset Password',
                'Password reset flow will be added soon.',
              )
            }
            isPassword
            value={password}
            onChangeText={setPassword}
          />

          {/* Primary Sign-In CTA */}
          <View className="mt-1">
            <PrimaryButton
              title="Sign in to Safarnama"
              rightIcon={
                <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.2} />
              }
              onPress={handleLogin}
              loading={loading}
            />
          </View>

          {/* New to Safarnama Link */}
          <View className="my-4 flex-row items-center justify-between px-1">
            <Text className="text-xs text-stone-700">New to Safarnama?</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('TravellerRegistration')}
              activeOpacity={0.7}
            >
              <Text className="text-xs font-bold text-[#04788A]">
                Create an account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Guide Registration Card */}
          <TouchableOpacity
            onPress={() => navigation.navigate('TravellerRegistration')}
            activeOpacity={0.8}
            className="mb-3 flex-row items-center justify-between rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] px-4 py-3.5"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-9 w-9 items-center justify-center rounded-xl bg-[#04788A]/10">
                <IdCard size={18} color="#04788A" strokeWidth={1.8} />
              </View>
              <View>
                <Text className="text-xs font-bold text-[#141414]">
                  Create account as a Guide
                </Text>
                <Text className="mt-0.5 text-[11px] text-stone-600">
                  For licensed Nepal trekking guides
                </Text>
              </View>
            </View>
            <ArrowRight size={16} color="#04788A" strokeWidth={2} />
          </TouchableOpacity>

          {/* Offline Maps Notice Card */}
          <View className="flex-row items-center rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] px-4 py-3">
            <View className="mr-3 h-6 w-6 items-center justify-center rounded-full bg-[#04788A]/15">
              <CheckCircle2 size={15} color="#04788A" strokeWidth={2} />
            </View>
            <Text className="flex-1 text-[11px] leading-[16px] text-stone-700">
              Offline maps already saved on this device remain accessible
              without signing in.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
