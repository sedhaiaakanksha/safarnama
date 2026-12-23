import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ShieldCheck,
  UserCheck,
  ChevronRight,
  LogOut,
  Clock,
} from 'lucide-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { getPendingGuidesApi } from '../../api/admin.api';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminDashboard'>;

const AdminDashboardScreen = ({ navigation }: Props) => {
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const pending = await getPendingGuidesApi();
      setPendingCount(pending.length);
    } catch (error) {
      console.error('Failed to load admin stats:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadStats);
    return unsubscribe;
  }, [navigation, loadStats]);

  const handleLogout = async () => {
    // await logout();
    navigation.replace('Login');
  };

  return (
    <View className="flex-1 bg-[#E8E2D2]">
      <StatusBar barStyle="dark-content" />

      {/* Top Header */}
      <View className="flex-row items-center justify-between border-b border-[#D8D1C0] px-6 pb-4 pt-12">
        <View className="flex-row items-center">
          <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-[#04788A]">
            <ShieldCheck size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text className="text-[11px] font-bold uppercase tracking-widest text-[#04788A]">
              Safarnama Admin
            </Text>
            <Text className="text-lg font-black text-[#141414]">
              Control Panel
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.75}
          className="h-9 w-9 items-center justify-center rounded-full border border-[#D8D1C0] bg-[#F5F2EA]"
        >
          <LogOut size={16} color="#141414" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadStats();
            }}
            tintColor="#04788A"
          />
        }
      >
        {/* Summary Stat Card */}
        <View className="mb-5 rounded-3xl bg-[#04788A] p-5 shadow-sm">
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-white/15 px-3 py-1">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-white">
                KYC Queue
              </Text>
            </View>
            <Clock size={18} color="#FFFFFF" />
          </View>

          <View className="mt-4">
            {loading ? (
              <ActivityIndicator color="#FFFFFF" className="self-start py-2" />
            ) : (
              <Text className="text-4xl font-black text-white">
                {pendingCount}
              </Text>
            )}
            <Text className="mt-1 text-xs font-medium text-white/90">
              {pendingCount === 1
                ? 'Guide registration awaiting verification'
                : 'Guide registrations awaiting verification'}
            </Text>
          </View>
        </View>

        {/* Section Title */}
        <Text className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-stone-600">
          Verification Tasks
        </Text>

        {/* Navigation Card to Guide Verification Screen */}
        <TouchableOpacity
          onPress={() => navigation.navigate('GuideVerification')}
          activeOpacity={0.85}
          className="flex-row items-center justify-between rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] p-4 shadow-sm"
        >
          <View className="flex-1 flex-row items-center pr-3">
            <View className="mr-3.5 h-11 w-11 items-center justify-center rounded-2xl bg-[#04788A]/12">
              <UserCheck size={22} color="#04788A" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-extrabold text-[#141414]">
                Review Guide Requests
              </Text>
              <Text className="mt-0.5 text-xs text-stone-600">
                Inspect citizenship, NID & license documents to approve or
                reject guides
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            {pendingCount > 0 && (
              <View className="mr-2 rounded-full bg-amber-500 px-2 py-0.5">
                <Text className="text-[11px] font-bold text-white">
                  {pendingCount}
                </Text>
              </View>
            )}
            <ChevronRight size={18} color="#04788A" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AdminDashboardScreen;
