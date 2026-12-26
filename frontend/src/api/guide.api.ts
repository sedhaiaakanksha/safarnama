import { apiFetch, BASE_URL } from './client.api';
import { LoginResponse, SelectedPhoto } from './auth.api';

export interface GuideRegisterPayload {
  [key: string]: unknown;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'GUIDE';
  guideType: 'LOCAL' | 'LICENSED';
  citizenshipNumber: string;
  nidNumber: string;
  licenseNumber?: string;
  yearsExperience?: number;
  bio?: string;
  serviceRegions?: string[];
  languagesSpoken?: string[];
  taanMemberId?: string;
  licenseValidUntil?: string;
}

export interface GuideKycFiles {
  citizenshipFront: SelectedPhoto;
  citizenshipBack: SelectedPhoto;
  nidImage: SelectedPhoto;
  licenseImage?: SelectedPhoto;
}

export const registerGuideApi = async (
  payload: GuideRegisterPayload,
): Promise<LoginResponse> => {
  return apiFetch<LoginResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
};

export const uploadGuideKycApi = async (
  files: GuideKycFiles,
  token: string,
): Promise<{ message: string; guideProfile: any }> => {
  const formData = new FormData();

  formData.append('citizenshipFront', {
    uri: files.citizenshipFront.uri,
    type: files.citizenshipFront.type || 'image/jpeg',
    name:
      files.citizenshipFront.fileName || `citizenship-front-${Date.now()}.jpg`,
  } as any);

  formData.append('citizenshipBack', {
    uri: files.citizenshipBack.uri,
    type: files.citizenshipBack.type || 'image/jpeg',
    name:
      files.citizenshipBack.fileName || `citizenship-back-${Date.now()}.jpg`,
  } as any);

  formData.append('nidImage', {
    uri: files.nidImage.uri,
    type: files.nidImage.type || 'image/jpeg',
    name: files.nidImage.fileName || `nid-${Date.now()}.jpg`,
  } as any);

  if (files.licenseImage) {
    formData.append('licenseImage', {
      uri: files.licenseImage.uri,
      type: files.licenseImage.type || 'image/jpeg',
      name: files.licenseImage.fileName || `license-${Date.now()}.jpg`,
    } as any);
  }

  const response = await fetch(`${BASE_URL}/guides/kyc-documents`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to upload KYC documents');
  }
  return data;
};
