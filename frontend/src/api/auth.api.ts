import { apiFetch, BASE_URL } from './client.api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'TRAVELLER' | 'GUIDE' | 'ADMIN';
  profilePicture?: string | null;
  travellerProfile?: any;
  guideProfile?: any;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
  [key: string]: unknown;
}
export interface TravellerRegisterPayload {
  [key: string]: unknown;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'TRAVELLER';
  ageRange?: string;
  trekkingExperience?: 'NONE' | 'SOME_DAY_HIKES' | 'MULTI_DAY_TREKS';
  fitnessLevel?: 'BEGINNER' | 'MODERATE' | 'ATHLETIC';
  preferredDifficulty?: 'EASY' | 'MODERATE' | 'CHALLENGING';
  timeDurability?:
    | 'DAYS_1_TO_3'
    | 'DAYS_4_TO_7'
    | 'DAYS_8_TO_14'
    | 'DAYS_15_PLUS';
  travelInterests?: string[];
}

export const loginApi = async (
  identifier: string,
  password: string,
): Promise<LoginResponse> => {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { identifier, password },
  });
};

export const registerTravellerApi = async (
  payload: TravellerRegisterPayload,
): Promise<LoginResponse> => {
  return apiFetch<LoginResponse>('/auth/register', {
    method: 'POST',
    body: payload,
  });
};

export interface SelectedPhoto {
  uri: string;
  type?: string;
  fileName?: string;
}

export const uploadProfilePictureApi = async (
  photo: SelectedPhoto,
  token: string,
): Promise<{ message: string; user: AuthUser }> => {
  const formData = new FormData();
  formData.append('profilePicture', {
    uri: photo.uri,
    type: photo.type || 'image/jpeg',
    name: photo.fileName || `profile-${Date.now()}.jpg`,
  } as any);

  const response = await fetch(`${apiFetch}/users/profile-picture`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to upload profile picture');
  }
  return data;
};
