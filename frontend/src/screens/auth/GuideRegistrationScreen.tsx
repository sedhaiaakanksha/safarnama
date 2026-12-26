import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  Compass,
  Award,
  ShieldCheck,
  Clock,
  Camera,
  User,
  FileText,
  FileCheck2,
  BriefcaseMedical,
  CreditCard,
} from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { SelectedPhoto, uploadProfilePictureApi } from '../../api/auth.api';
import { registerGuideApi, uploadGuideKycApi } from '../../api/guide.api';
import PrimaryButton from '../../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'GuideRegistration'>;

const LOCAL_REGIONS = [
  'Manaslu',
  'Tsum Valley',
  'Langtang',
  'Annapurna',
  'Everest',
];

const LICENSED_REGIONS = [
  'Everest',
  'Manaslu',
  'Langtang',
  'Annapurna',
  'Upper Mustang',
];

const LOCAL_LANGUAGES = ['Nepali', 'English', 'Tamang', 'Sherpa'];
const LICENSED_LANGUAGES = ['Nepali', 'English', 'Sherpa', 'Hindi'];

const GuideRegistrationScreen = ({ navigation, route }: Props) => {
  const initialEmail = route.params?.email ?? '';
  const initialPassword = route.params?.password ?? '';

  // Active Guide Type toggle ('LOCAL' | 'LICENSED')
  const [guideType, setGuideType] = useState<'LOCAL' | 'LICENSED'>('LOCAL');
  const isLicensed = guideType === 'LICENSED';

  // Shared Personal Information
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [name, setName] = useState(route.params?.name ?? '');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState(initialPassword);
  const [phone, setPhone] = useState(route.params?.phone ?? '');
  const [yearsExperience, setYearsExperience] = useState('9');
  const [experience, setExperience] = useState('');

  // Shared KYC Numbers
  const [citizenshipNumber, setCitizenshipNumber] = useState('');
  const [nidNumber, setNidNumber] = useState('');

  const [customLocalRegions, setCustomLocalRegions] = useState<string[]>([
    'Manaslu',
    'Tsum Valley',
    'Langtang',
    'Annapurna',
    'Everest',
  ]);
  const [customLicensedRegions, setCustomLicensedRegions] = useState<string[]>([
    'Everest',
    'Manaslu',
    'Langtang',
    'Annapurna',
    'Upper Mustang',
  ]);
  const [newRegionInput, setNewRegionInput] = useState('');
  const handleAddCustomRegion = () => {
    const formatted = newRegionInput
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase()); // Title Case (e.g., "ruby valley" -> "Ruby Valley")

    if (!formatted) return;

    const currentList = isLicensed ? customLicensedRegions : customLocalRegions;
    const setList = isLicensed
      ? setCustomLicensedRegions
      : setCustomLocalRegions;

    const exists = currentList.some(
      r => r.toLowerCase() === formatted.toLowerCase(),
    );

    if (!exists) {
      setList(prev => [...prev, formatted]);
    }

    // Auto-select the newly added (or existing) region
    setSelectedRegions(prev =>
      prev.some(r => r.toLowerCase() === formatted.toLowerCase())
        ? prev
        : [...prev, formatted],
    );

    setNewRegionInput('');
    const regionOptions = isLicensed
      ? customLicensedRegions
      : customLocalRegions;
  };

  // Licensed-only Details
  const [licenseNumber, setLicenseNumber] = useState('');
  const [taanMemberId, setTaanMemberId] = useState('');
  const [validUntil, setValidUntil] = useState('Dec 2027');

  // Regions & Languages
  const [selectedRegions, setSelectedRegions] = useState<string[]>([
    'Manaslu',
    'Tsum Valley',
  ]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([
    'Nepali',
    'English',
  ]);

  // Shared KYC Documents (Required for both LOCAL and LICENSED)
  const [citizenshipFront, setCitizenshipFront] =
    useState<SelectedPhoto | null>(null);
  const [citizenshipBack, setCitizenshipBack] = useState<SelectedPhoto | null>(
    null,
  );
  const [nidDoc, setNidDoc] = useState<SelectedPhoto | null>(null);

  // Local-only Optional Document
  const [wardLetter, setWardLetter] = useState<SelectedPhoto | null>(null);

  // Licensed-only Documents
  const [trekkingLicenseDoc, setTrekkingLicenseDoc] =
    useState<SelectedPhoto | null>(null);
  const [taanIdDoc, setTaanIdDoc] = useState<SelectedPhoto | null>(null);
  const [firstAidDoc, setFirstAidDoc] = useState<SelectedPhoto | null>(null);

  const [loading, setLoading] = useState(false);

  const pickImage = async (
    setter: React.Dispatch<React.SetStateAction<SelectedPhoto | null>>,
  ) => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 1,
    });
    if (result.didCancel) return;

    const asset = result.assets?.[0];
    if (!asset || !asset.uri) return;

    setter({
      uri: asset.uri,
      type: asset.type,
      fileName: asset.fileName,
    });
  };

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    setter(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item],
    );
  };

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      Alert.alert(
        'Missing details',
        'Please complete your name, email, phone number, and password.',
      );
      return;
    }

    if (!citizenshipNumber.trim() || !nidNumber.trim()) {
      Alert.alert(
        'KYC numbers required',
        'Please enter both your Citizenship Number and National ID (NID) Number.',
      );
      return;
    }

    if (isLicensed && !licenseNumber.trim()) {
      Alert.alert(
        'Licence number required',
        'Licensed guides must enter their NTB / NATHM Licence Number.',
      );
      return;
    }

    if (!citizenshipFront || !citizenshipBack || !nidDoc) {
      Alert.alert(
        'Documents required',
        'Please attach Citizenship (Front & Back) and National ID photos for admin verification.',
      );
      return;
    }

    if (isLicensed && !trekkingLicenseDoc) {
      Alert.alert(
        'Trekking licence required',
        'Please attach your Trekking Guide Licence (NTB / NATHM) image.',
      );
      return;
    }

    try {
      setLoading(true);

      const { token, user } = await registerGuideApi({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim().replace(/\s+/g, ''),
        password,
        role: 'GUIDE',
        guideType,
        citizenshipNumber: citizenshipNumber.trim(),
        nidNumber: nidNumber.trim(),
        ...(isLicensed && {
          licenseNumber: licenseNumber.trim(),
          taanMemberId: taanMemberId.trim(),
          licenseValidUntil: validUntil.trim(),
        }),
        yearsExperience: Number(yearsExperience) || 0,
        bio: experience.trim(),
        serviceRegions: selectedRegions,
        languagesSpoken: selectedLanguages,
      });

      let finalUser = user;
      if (photo) {
        const avatarRes = await uploadProfilePictureApi(photo, token);
        finalUser = avatarRes.user;
      }

      await uploadGuideKycApi(
        {
          citizenshipFront,
          citizenshipBack,
          nidImage: nidDoc,
          ...(isLicensed && trekkingLicenseDoc
            ? { licenseImage: trekkingLicenseDoc }
            : {}),
        },
        token,
      );

      await AsyncStorage.setItem('safarnama_token', token);
      await AsyncStorage.setItem('safarnama_user', JSON.stringify(finalUser));

      Alert.alert(
        isLicensed ? 'Licences Submitted' : 'Submitted for Verification',
        isLicensed
          ? 'Your NTB/NATHM licence and credentials are now pending administrator verification.'
          : 'Your Local Guide documents have been submitted and are pending administrator review.',
      );
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (error: any) {
      Alert.alert(
        'Submission failed',
        error?.message || 'Could not submit your guide verification.',
      );
    } finally {
      setLoading(false);
    }
  };

  const regionOptions = isLicensed ? LICENSED_REGIONS : LOCAL_REGIONS;
  const languageOptions = isLicensed ? LICENSED_LANGUAGES : LOCAL_LANGUAGES;

  return (
    <View className="flex-1 bg-[#F5F2EA]">
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View className="flex-row items-center justify-between px-5 pb-3 pt-12">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            className="h-9 w-9 items-center justify-center rounded-full border border-[#E2DFD5] bg-white"
          >
            <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
          </TouchableOpacity>

          <View className="ml-3">
            <Text className="text-[10px] font-bold tracking-widest text-[#04788A]">
              {isLicensed ? 'OFFICIAL CREDENTIALS' : 'GUIDE VERIFICATION'}
            </Text>
            <Text className="text-xl font-black text-[#141414]">
              {isLicensed ? 'Licensed Guide' : 'Guide Registration'}
            </Text>
          </View>
        </View>

        {isLicensed && (
          <View className="flex-row items-center rounded-full bg-[#04788A] px-3 py-1">
            <Award size={12} color="#FFFFFF" />
            <Text className="ml-1 text-[10px] font-bold text-white">
              Licensed
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
      >
        {/* Status Card */}
        <View className="mt-2 rounded-2xl border border-[#E4DFD3] bg-[#EFECE3] p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-[10px] font-bold tracking-wider text-stone-500">
              STATUS
            </Text>
            <View className="flex-row gap-1.5">
              <View className="rounded-full bg-[#F59E0B] px-2.5 py-0.5">
                <Text className="text-[10px] font-bold text-white">
                  Pending
                </Text>
              </View>
              <View className="rounded-full border border-[#D8D3C6] bg-white px-2.5 py-0.5">
                <Text className="text-[10px] font-medium text-stone-400">
                  Approved
                </Text>
              </View>
              <View className="rounded-full border border-[#D8D3C6] bg-white px-2.5 py-0.5">
                <Text className="text-[10px] font-medium text-stone-400">
                  Rejected
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-3 flex-row items-start">
            <Clock size={15} color="#57534E" style={{ marginTop: 2 }} />
            <View className="ml-2 flex-1">
              <Text className="text-xs font-bold text-[#141414]">
                {isLicensed
                  ? 'Pending licence verification'
                  : 'Pending administrator review'}
              </Text>
              <Text className="mt-0.5 text-[11px] leading-4 text-stone-600">
                {isLicensed
                  ? 'An administrator will verify your NTB/NATHM licence and association ID before your Licensed Guide badge is activated.'
                  : 'Your profile is not marked as verified until an administrator reviews and approves your submitted documents.'}
              </Text>
            </View>
          </View>
        </View>

        {/* Guide Type Selector */}
        <View className="mt-5 flex-row items-center justify-between">
          <Text className="text-sm font-extrabold text-[#141414]">
            Guide Type
          </Text>
          <Text className="text-[11px] text-stone-500">Select one</Text>
        </View>

        <View className="mt-2.5 flex-row gap-3">
          {/* Option 1: Local Guide */}
          <TouchableOpacity
            onPress={() => setGuideType('LOCAL')}
            activeOpacity={0.85}
            className={`flex-1 rounded-2xl bg-white p-3.5 ${
              !isLicensed
                ? 'border-2 border-[#04788A]'
                : 'border border-[#E2DFD5]'
            }`}
          >
            <View className="flex-row items-center justify-between">
              <View
                className={`h-7 w-7 items-center justify-center rounded-lg ${
                  !isLicensed ? 'bg-[#E6F4F6]' : 'bg-stone-100'
                }`}
              >
                <Compass
                  size={15}
                  color={!isLicensed ? '#04788A' : '#57534E'}
                />
              </View>
              <View
                className={`h-4 w-4 items-center justify-center rounded-full ${
                  !isLicensed
                    ? 'border-2 border-[#04788A]'
                    : 'border border-stone-300'
                }`}
              >
                {!isLicensed && (
                  <View className="h-2 w-2 rounded-full bg-[#04788A]" />
                )}
              </View>
            </View>
            <Text className="mt-2.5 text-xs font-extrabold text-[#141414]">
              Local Guide
            </Text>
            <Text className="mt-0.5 text-[10px] text-stone-500">
              Citizenship required
            </Text>
          </TouchableOpacity>

          {/* Option 2: Licensed Guide */}
          <TouchableOpacity
            onPress={() => setGuideType('LICENSED')}
            activeOpacity={0.85}
            className={`flex-1 rounded-2xl bg-white p-3.5 ${
              isLicensed
                ? 'border-2 border-[#04788A]'
                : 'border border-[#E2DFD5]'
            }`}
          >
            <View className="flex-row items-center justify-between">
              <View
                className={`h-7 w-7 items-center justify-center rounded-lg ${
                  isLicensed ? 'bg-[#E6F4F6]' : 'bg-stone-100'
                }`}
              >
                <Award size={15} color={isLicensed ? '#04788A' : '#57534E'} />
              </View>
              <View
                className={`h-4 w-4 items-center justify-center rounded-full ${
                  isLicensed
                    ? 'border-2 border-[#04788A]'
                    : 'border border-stone-300'
                }`}
              >
                {isLicensed && (
                  <View className="h-2 w-2 rounded-full bg-[#04788A]" />
                )}
              </View>
            </View>
            <Text className="mt-2.5 text-xs font-extrabold text-[#141414]">
              Licensed Guide
            </Text>
            <Text className="mt-0.5 text-[10px] text-stone-500">
              Licences required
            </Text>
          </TouchableOpacity>
        </View>

        {/* Contextual Callout Banner */}
        {!isLicensed ? (
          <View className="mt-3 flex-row items-start rounded-2xl border border-[#C7DFB2] bg-[#E8F2DF] p-3">
            <ShieldCheck size={16} color="#2F6B1E" style={{ marginTop: 1 }} />
            <Text className="ml-2 flex-1 text-[11px] leading-4 text-[#234E16]">
              <Text className="font-bold">Local Guide:</Text> Provide your
              citizenship for admin approval. Approved local guides can
              contribute hidden locations for travellers.
            </Text>
          </View>
        ) : (
          <View className="mt-3 flex-row items-start rounded-2xl border border-[#E4DFD3] bg-[#EFECE3] p-3">
            <ShieldCheck size={16} color="#04788A" style={{ marginTop: 1 }} />
            <Text className="ml-2 flex-1 text-[11px] leading-4 text-stone-700">
              <Text className="font-bold text-[#141414]">Licensed Guide:</Text>{' '}
              Provide all necessary trekking licences and association
              credentials for administrator verification.
            </Text>
          </View>
        )}

        {/* Personal Information */}
        <Text className="mt-6 text-sm font-extrabold text-[#141414]">
          Personal Information
        </Text>

        {/* Avatar + Upload Photo */}
        <View className="mt-3 flex-row items-center">
          <TouchableOpacity
            onPress={() => pickImage(setPhoto)}
            activeOpacity={0.8}
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-[#D8D1C0] bg-white"
          >
            {photo ? (
              <Image source={{ uri: photo.uri }} className="h-full w-full" />
            ) : (
              <User size={24} color="#78716C" />
            )}
          </TouchableOpacity>

          <View className="ml-3.5">
            <TouchableOpacity
              onPress={() => pickImage(setPhoto)}
              activeOpacity={0.8}
              className="flex-row items-center self-start rounded-full border border-[#D8D3C6] bg-white px-3.5 py-1.5"
            >
              <Camera size={13} color="#141414" />
              <Text className="ml-1.5 text-xs font-bold text-[#141414]">
                Upload photo
              </Text>
            </TouchableOpacity>
            <Text className="mt-1 text-[10px] text-stone-500">
              {isLicensed
                ? 'Clear headshot matching licence'
                : 'Clear headshot without sunglasses'}
            </Text>
          </View>
        </View>

        {/* Full Name */}
        <Text className="mt-4 mb-1.5 text-xs font-bold text-[#141414]">
          {isLicensed ? 'Full legal name' : 'Full name'}
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={isLicensed ? 'Dorje Sherpa' : 'Karma Tamang'}
          placeholderTextColor="#9CA3AF"
          className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
        />

        {/* Email & Password (shown if not prefilled from Step 1) */}
        {!initialEmail && (
          <>
            <Text className="mt-3.5 mb-1.5 text-xs font-bold text-[#141414]">
              Email address
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={
                isLicensed ? 'dorje@safarnama.com' : 'karma@safarnama.com'
              }
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
            />

            <Text className="mt-3.5 mb-1.5 text-xs font-bold text-[#141414]">
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters with 1 number"
              secureTextEntry
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
            />
          </>
        )}

        {/* Phone Number + Years Guiding / Licensed */}
        <View className="mt-3.5 flex-row gap-3">
          <View className="flex-[1.3]">
            <Text className="mb-1.5 text-xs font-bold text-[#141414]">
              Phone number
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+977 984-205-8812"
              keyboardType="phone-pad"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
            />
          </View>

          <View className="flex-1">
            <Text className="mb-1.5 text-xs font-bold text-[#141414]">
              {isLicensed ? 'Years licensed' : 'Years guiding'}
            </Text>
            <TextInput
              value={yearsExperience}
              onChangeText={setYearsExperience}
              placeholder={isLicensed ? '11' : '9'}
              keyboardType="number-pad"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
            />
          </View>
        </View>

        {/* Conditional Licence Details Section (Only when guideType === 'LICENSED') */}
        {isLicensed && (
          <>
            <Text className="mt-6 text-sm font-extrabold text-[#141414]">
              Licence Details
            </Text>

            <Text className="mt-3 mb-1.5 text-xs font-bold text-[#141414]">
              NTB / NATHM Licence Number
            </Text>
            <TextInput
              value={licenseNumber}
              onChangeText={setLicenseNumber}
              placeholder="NTB-TG-2026-4512"
              autoCapitalize="characters"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs font-medium text-[#141414]"
            />
          </>
        )}

        {/* Shared Citizenship & NID Numbers (Required for ALL guides) */}
        <View className="mt-3.5 flex-row gap-3">
          <View className="flex-1">
            <Text className="mb-1.5 text-xs font-bold text-[#141414]">
              Citizenship No.
            </Text>
            <TextInput
              value={citizenshipNumber}
              onChangeText={setCitizenshipNumber}
              placeholder="12-01-75-04321"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-3.5 py-3 text-xs font-medium text-[#141414]"
            />
          </View>

          <View className="flex-1">
            <Text className="mb-1.5 text-xs font-bold text-[#141414]">
              National ID (NID)
            </Text>
            <TextInput
              value={nidNumber}
              onChangeText={setNidNumber}
              placeholder="492-810-334-1"
              placeholderTextColor="#9CA3AF"
              className="rounded-2xl border border-[#E2DFD5] bg-white px-3.5 py-3 text-xs font-medium text-[#141414]"
            />
          </View>
        </View>

        {/* Guiding Experience & Services (Shown for Local Guide) */}
        {!isLicensed && (
          <>
            <Text className="mt-3.5 mb-1.5 text-xs font-bold text-[#141414]">
              Guiding experience & services
            </Text>
            <TextInput
              value={experience}
              onChangeText={setExperience}
              placeholder="Circuit guiding in Manaslu and Tsum Valley, permit checkpoint coordination, and teahouse logistics."
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholderTextColor="#9CA3AF"
              className="min-h-[82px] rounded-2xl border border-[#E2DFD5] bg-white px-4 py-3 text-xs leading-5 text-[#141414]"
            />
          </>
        )}

        {/* Regions & Languages Card */}
        <View className="mt-5 rounded-2xl border border-[#E4DFD3] bg-[#EFECE3] p-4">
          <Text className="text-xs font-bold text-[#141414]">
            {isLicensed ? 'Permitted Regions' : 'Service regions'}
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-2">
            {regionOptions.map(region => {
              const active = selectedRegions.includes(region);
              return (
                <TouchableOpacity
                  key={region}
                  onPress={() => toggleItem(region, setSelectedRegions)}
                  className={`rounded-full border px-3.5 py-1.5 ${
                    active
                      ? 'border-[#9AC958] bg-[#BCE57A]'
                      : 'border-[#E2DFD5] bg-white'
                  }`}
                >
                  <Text className="text-xs font-semibold text-[#141414]">
                    {region}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text className="mt-4 text-xs font-bold text-[#141414]">
            {isLicensed ? 'Languages Spoken' : 'Languages spoken'}
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-2">
            {languageOptions.map(lang => {
              const active = selectedLanguages.includes(lang);
              return (
                <TouchableOpacity
                  key={lang}
                  onPress={() => toggleItem(lang, setSelectedLanguages)}
                  className={`rounded-full border px-3.5 py-1.5 ${
                    active
                      ? 'border-[#9AC958] bg-[#BCE57A]'
                      : 'border-[#E2DFD5] bg-white'
                  }`}
                >
                  <Text className="text-xs font-semibold text-[#141414]">
                    {lang}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        {/* Add Custom Service Region */}
        <View className="mt-3 flex-row items-center gap-2">
          <TextInput
            value={newRegionInput}
            onChangeText={setNewRegionInput}
            onSubmitEditing={handleAddCustomRegion}
            returnKeyType="done"
            placeholder="Add custom region (e.g., Ruby Valley, Makalu)"
            placeholderTextColor="#9CA3AF"
            className="flex-1 rounded-full border border-[#D8D3C6] bg-white px-3.5 py-2 text-xs text-[#141414]"
          />
          <TouchableOpacity
            onPress={handleAddCustomRegion}
            activeOpacity={0.8}
            className="rounded-full bg-[#04788A] px-3.5 py-2"
          >
            <Text className="text-xs font-bold text-white">+ Add</Text>
          </TouchableOpacity>
        </View>

        {/* Credentials & Documents */}
        <Text className="mt-6 text-sm font-extrabold text-[#141414]">
          {isLicensed
            ? 'Required Licences & Documents'
            : 'Credentials & Documents'}
        </Text>
        <Text className="mt-0.5 text-[11px] leading-4 text-stone-500">
          {isLicensed
            ? 'Provide all necessary trekking licences and supporting certificates for administrator verification.'
            : 'Upload clear scans for administrator verification before your guide account is approved.'}
        </Text>

        {/* Licensed-only Document Upload Rows */}
        {isLicensed && (
          <>
            {/* Trekking Guide Licence (NTB / NATHM) */}
            <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white p-3.5">
              <View className="flex-1 flex-row items-center pr-2">
                <View
                  className={`h-9 w-9 items-center justify-center rounded-xl ${
                    trekkingLicenseDoc ? 'bg-[#E6F4F6]' : 'bg-stone-100'
                  }`}
                >
                  {trekkingLicenseDoc ? (
                    <FileCheck2 size={17} color="#04788A" />
                  ) : (
                    <FileText size={17} color="#78716C" />
                  )}
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-xs font-bold text-[#141414]">
                    Trekking Guide Licence (NTB / NATHM)
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="mt-0.5 text-[10px] text-stone-500"
                  >
                    {trekkingLicenseDoc?.fileName || 'JPG or PNG'} · Required
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => pickImage(setTrekkingLicenseDoc)}
                className="rounded-full border border-[#D8D3C6] bg-[#F8F6F0] px-3 py-1.5"
              >
                <Text
                  className={`text-[11px] font-bold ${
                    trekkingLicenseDoc ? 'text-[#04788A]' : 'text-[#141414]'
                  }`}
                >
                  {trekkingLicenseDoc ? 'Replace' : 'Attach'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Shared Document Upload Rows (Required for ALL guides) */}
        {/* Citizenship Front */}
        <View className="mt-2.5 flex-row items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white p-3.5">
          <View className="flex-1 flex-row items-center pr-2">
            <View
              className={`h-9 w-9 items-center justify-center rounded-xl ${
                citizenshipFront ? 'bg-[#E6F4F6]' : 'bg-stone-100'
              }`}
            >
              {citizenshipFront ? (
                <FileCheck2 size={17} color="#04788A" />
              ) : (
                <CreditCard size={17} color="#78716C" />
              )}
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-[#141414]">
                Citizenship Certificate (Front)
              </Text>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-[10px] text-stone-500"
              >
                {citizenshipFront?.fileName || 'JPG or PNG'} · Required
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => pickImage(setCitizenshipFront)}
            className="rounded-full border border-[#D8D3C6] bg-[#F8F6F0] px-3 py-1.5"
          >
            <Text
              className={`text-[11px] font-bold ${
                citizenshipFront ? 'text-[#04788A]' : 'text-[#141414]'
              }`}
            >
              {citizenshipFront ? 'Replace' : 'Attach'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Citizenship Back */}
        <View className="mt-2.5 flex-row items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white p-3.5">
          <View className="flex-1 flex-row items-center pr-2">
            <View
              className={`h-9 w-9 items-center justify-center rounded-xl ${
                citizenshipBack ? 'bg-[#E6F4F6]' : 'bg-stone-100'
              }`}
            >
              {citizenshipBack ? (
                <FileCheck2 size={17} color="#04788A" />
              ) : (
                <CreditCard size={17} color="#78716C" />
              )}
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-[#141414]">
                Citizenship Certificate (Back)
              </Text>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-[10px] text-stone-500"
              >
                {citizenshipBack?.fileName || 'JPG or PNG'} · Required
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => pickImage(setCitizenshipBack)}
            className="rounded-full border border-[#D8D3C6] bg-[#F8F6F0] px-3 py-1.5"
          >
            <Text
              className={`text-[11px] font-bold ${
                citizenshipBack ? 'text-[#04788A]' : 'text-[#141414]'
              }`}
            >
              {citizenshipBack ? 'Replace' : 'Attach'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* National ID (NID) */}
        <View className="mt-2.5 flex-row items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white p-3.5">
          <View className="flex-1 flex-row items-center pr-2">
            <View
              className={`h-9 w-9 items-center justify-center rounded-xl ${
                nidDoc ? 'bg-[#E6F4F6]' : 'bg-stone-100'
              }`}
            >
              {nidDoc ? (
                <FileCheck2 size={17} color="#04788A" />
              ) : (
                <CreditCard size={17} color="#78716C" />
              )}
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-[#141414]">
                National ID Card (NID)
              </Text>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-[10px] text-stone-500"
              >
                {nidDoc?.fileName || 'JPG or PNG'} · Required
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => pickImage(setNidDoc)}
            className="rounded-full border border-[#D8D3C6] bg-[#F8F6F0] px-3 py-1.5"
          >
            <Text
              className={`text-[11px] font-bold ${
                nidDoc ? 'text-[#04788A]' : 'text-[#141414]'
              }`}
            >
              {nidDoc ? 'Replace' : 'Attach'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Local-only Optional Document */}
        {/* {!isLicensed && (
          <View className="mt-2.5 flex-row items-center justify-between rounded-2xl border border-[#E2DFD5] bg-white p-3.5">
            <View className="flex-1 flex-row items-center pr-2">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-stone-100">
                <FileText size={17} color="#78716C" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-xs font-bold text-[#141414]">
                  Local Ward / Community Letter
                </Text>
                <Text
                  numberOfLines={1}
                  className="mt-0.5 text-[10px] text-stone-500"
                >
                  {wardLetter?.fileName || 'Optional · JPG or PNG'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => pickImage(setWardLetter)}
              className="rounded-full border border-[#D8D3C6] bg-[#F8F6F0] px-3 py-1.5"
            >
              <Text className="text-[11px] font-bold text-[#141414]">
                {wardLetter ? 'Replace' : 'Attach'}
              </Text>
            </TouchableOpacity>
          </View>
        )} */}

        {/* Submit Button */}
        <View className="mt-6">
          <PrimaryButton
            title={
              isLicensed
                ? 'Submit Licences for Verification'
                : 'Submit for Verification'
            }
            onPress={handleSubmit}
            loading={loading}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default GuideRegistrationScreen;
