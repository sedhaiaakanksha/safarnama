import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  ShieldCheck,
  Check,
  X,
  FileText,
  Phone,
  Mail,
} from 'lucide-react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import {
  getPendingGuidesApi,
  reviewGuideApi,
  PendingGuide,
} from '../../api/admin.api';

type Props = NativeStackScreenProps<RootStackParamList, 'GuideVerification'>;

const GuideVerificationScreen = ({ navigation }: Props) => {
  const [guides, setGuides] = useState<PendingGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const [rejectTarget, setRejectTarget] = useState<PendingGuide | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  const fetchPendingGuides = useCallback(async () => {
    try {
      const data = await getPendingGuidesApi();
      setGuides(data);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to load pending guides.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingGuides();
  }, [fetchPendingGuides]);

  const handleApprove = (guide: PendingGuide) => {
    Alert.alert(
      'Approve Guide',
      `Verify ${guide.user.name} as a ${guide.guideType} guide?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              setSubmittingId(guide.id);
              await reviewGuideApi(guide.id, 'APPROVE');
              setGuides(prev => prev.filter(g => g.id !== guide.id));
            } catch (error: any) {
              Alert.alert(
                'Action Failed',
                error?.message || 'Could not approve guide.',
              );
            } finally {
              setSubmittingId(null);
            }
          },
        },
      ],
    );
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    const trimmed = rejectionReason.trim();
    if (!trimmed) {
      Alert.alert('Reason Required', 'Please enter why this KYC was rejected.');
      return;
    }

    try {
      setSubmittingId(rejectTarget.id);
      await reviewGuideApi(rejectTarget.id, 'REJECT', trimmed);
      setGuides(prev => prev.filter(g => g.id !== rejectTarget.id));
      setRejectTarget(null);
      setRejectionReason('');
    } catch (error: any) {
      Alert.alert('Action Failed', error?.message || 'Could not reject guide.');
    } finally {
      setSubmittingId(null);
    }
  };

  const renderDocThumb = (label: string, url: string | null) => {
    if (!url) return null;
    return (
      <TouchableOpacity
        key={label}
        onPress={() => setPreviewImageUrl(url)}
        activeOpacity={0.8}
        className="mr-2.5 items-center"
      >
        <Image
          source={{ uri: url }}
          className="h-16 w-20 rounded-xl border border-[#D8D1C0] bg-stone-200"
          resizeMode="cover"
        />
        <Text className="mt-1 text-[10px] font-medium text-stone-600">
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderGuideCard = ({ item }: { item: PendingGuide }) => {
    const isBusy = submittingId === item.id;
    const hasDocs = Object.values(item.documents).some(Boolean);

    return (
      <View className="mb-4 rounded-2xl border border-[#DFD9C8] bg-[#F5F2EA] p-4 shadow-sm">
        {/* Guide Name, Contact & Type Badge */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-2">
            <Text className="text-base font-extrabold text-[#141414]">
              {item.user.name}
            </Text>
            <View className="mt-1 flex-row items-center">
              <Mail size={12} color="#57534E" />
              <Text className="ml-1.5 text-xs text-stone-600">
                {item.user.email}
              </Text>
            </View>
            <View className="mt-0.5 flex-row items-center">
              <Phone size={12} color="#57534E" />
              <Text className="ml-1.5 text-xs text-stone-600">
                {item.user.phone}
              </Text>
            </View>
          </View>

          <View
            className={`rounded-full px-3 py-1 ${
              item.guideType === 'LICENSED'
                ? 'bg-[#04788A]/15'
                : 'bg-amber-500/15'
            }`}
          >
            <Text
              className={`text-[10px] font-bold tracking-wider ${
                item.guideType === 'LICENSED'
                  ? 'text-[#04788A]'
                  : 'text-amber-800'
              }`}
            >
              {item.guideType}
            </Text>
          </View>
        </View>

        {/* KYC Numbers */}
        <View className="mt-3 rounded-xl border border-[#E6E0D0] bg-white p-3">
          <View className="flex-row justify-between">
            <Text className="text-xs text-stone-500">Citizenship No.</Text>
            <Text className="text-xs font-bold text-[#141414]">
              {item.citizenshipNumber}
            </Text>
          </View>
          <View className="mt-1.5 flex-row justify-between">
            <Text className="text-xs text-stone-500">NID No.</Text>
            <Text className="text-xs font-bold text-[#141414]">
              {item.nidNumber}
            </Text>
          </View>
          {item.guideType === 'LICENSED' && (
            <View className="mt-1.5 flex-row justify-between">
              <Text className="text-xs text-stone-500">License No.</Text>
              <Text className="text-xs font-bold text-[#04788A]">
                {item.licenseNumber || 'N/A'}
              </Text>
            </View>
          )}
        </View>

        {/* KYC Document Thumbnails */}
        <View className="mt-3">
          <View className="mb-1.5 flex-row items-center">
            <FileText size={13} color="#57534E" />
            <Text className="ml-1.5 text-xs font-semibold text-stone-700">
              KYC Documents {hasDocs ? '(Tap to inspect)' : '(None uploaded)'}
            </Text>
          </View>

          {hasDocs && (
            <View className="flex-row flex-wrap">
              {renderDocThumb('ID Front', item.documents.citizenshipFrontUrl)}
              {renderDocThumb('ID Back', item.documents.citizenshipBackUrl)}
              {renderDocThumb('NID', item.documents.nidImageUrl)}
              {renderDocThumb('License', item.documents.licenseImageUrl)}
            </View>
          )}
        </View>

        {/* Reject / Approve Buttons */}
        <View className="mt-4 flex-row gap-3">
          <TouchableOpacity
            onPress={() => {
              setRejectTarget(item);
              setRejectionReason('');
            }}
            disabled={isBusy}
            activeOpacity={0.8}
            className="flex-1 flex-row items-center justify-center rounded-full border border-red-300 bg-red-50 py-3"
          >
            <X size={16} color="#DC2626" strokeWidth={2.2} />
            <Text className="ml-1.5 text-xs font-bold text-red-700">
              Reject
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleApprove(item)}
            disabled={isBusy}
            activeOpacity={0.85}
            className="flex-1 flex-row items-center justify-center rounded-full bg-[#04788A] py-3"
          >
            {isBusy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Check size={16} color="#FFFFFF" strokeWidth={2.2} />
                <Text className="ml-1.5 text-xs font-bold text-white">
                  Approve
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-[#E8E2D2]">
      <StatusBar barStyle="dark-content" />

      {/* Top Back Header */}
      <View className="flex-row items-center border-b border-[#D8D1C0] px-5 pb-4 pt-12">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          className="mr-3 h-9 w-9 items-center justify-center rounded-full bg-[#F5F2EA]"
        >
          <ArrowLeft size={18} color="#141414" strokeWidth={2.2} />
        </TouchableOpacity>

        <View>
          <Text className="text-lg font-black text-[#141414]">
            Guide Verification
          </Text>
          <Text className="text-xs text-stone-600">
            {guides.length} pending{' '}
            {guides.length === 1 ? 'request' : 'requests'}
          </Text>
        </View>
      </View>

      {/* Pending Guides List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#04788A" />
        </View>
      ) : (
        <FlatList
          data={guides}
          keyExtractor={item => item.id}
          renderItem={renderGuideCard}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchPendingGuides();
              }}
              tintColor="#04788A"
            />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <ShieldCheck size={42} color="#04788A" />
              <Text className="mt-3 text-base font-bold text-[#141414]">
                All Caught Up
              </Text>
              <Text className="mt-1 text-center text-xs text-stone-600">
                No pending guide registrations right now.
              </Text>
            </View>
          }
        />
      )}

      {/* Rejection Reason Modal */}
      <Modal
        visible={!!rejectTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setRejectTarget(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/60 px-6">
          <View className="w-full rounded-3xl bg-[#F5F2EA] p-5">
            <Text className="text-base font-extrabold text-[#141414]">
              Reject {rejectTarget?.user.name}
            </Text>
            <Text className="mt-1 text-xs text-stone-600">
              Provide a clear reason so the guide knows what to fix and
              re-upload.
            </Text>

            <TextInput
              value={rejectionReason}
              onChangeText={setRejectionReason}
              placeholder="e.g., Citizenship back photo is blurry"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="mt-3 h-24 rounded-2xl border border-[#D8D1C0] bg-white p-3.5 text-sm text-[#141414]"
            />

            <View className="mt-4 flex-row gap-3">
              <TouchableOpacity
                onPress={() => setRejectTarget(null)}
                className="flex-1 items-center rounded-full border border-stone-300 bg-white py-3"
              >
                <Text className="text-xs font-bold text-stone-700">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmReject}
                disabled={!!submittingId}
                className="flex-1 items-center rounded-full bg-red-600 py-3"
              >
                <Text className="text-xs font-bold text-white">
                  Confirm Reject
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Full-Screen Document Preview Modal */}
      <Modal
        visible={!!previewImageUrl}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewImageUrl(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/90 p-4">
          <TouchableOpacity
            onPress={() => setPreviewImageUrl(null)}
            className="absolute right-5 top-12 z-10 h-10 w-10 items-center justify-center rounded-full bg-white/20"
          >
            <X size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {previewImageUrl && (
            <Image
              source={{ uri: previewImageUrl }}
              className="h-[75%] w-full rounded-2xl"
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

export default GuideVerificationScreen;
