import { apiFetch } from './client.api';

export interface PendingGuide {
  id: string;
  userId: string;
  guideType: 'LOCAL' | 'LICENSED';
  citizenshipNumber: string;
  nidNumber: string;
  licenseNumber: string | null;
  documents: {
    citizenshipFrontUrl: string | null;
    citizenshipBackUrl: string | null;
    nidImageUrl: string | null;
    licenseImageUrl: string | null;
  };
  verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  isVerified: boolean;
  submittedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    profilePicture: string | null;
  };
}

// GET /api/admin/guides/pending
export const getPendingGuidesApi = async (): Promise<PendingGuide[]> => {
  const data = await apiFetch<{ count: number; guides: PendingGuide[] }>(
    '/admin/guides/pending',
  );
  return data.guides;
};

// PATCH /api/admin/guides/:id/review
export const reviewGuideApi = async (
  guideProfileId: string,
  action: 'APPROVE' | 'REJECT',
  rejectionReason?: string,
) => {
  return apiFetch(`/admin/guides/${guideProfileId}/review`, {
    method: 'PATCH',
    body: {
      action,
      ...(action === 'REJECT' ? { rejectionReason } : {}),
    },
  });
};
