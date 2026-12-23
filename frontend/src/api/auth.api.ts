import { apiFetch } from './client.api';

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
