// Types for agronomy module

export type ProblemType = 'disease' | 'pest' | 'soil' | 'irrigation' | 'nutrition' | 'other';
export type SeverityLevel = 'light' | 'moderate' | 'severe';

export interface AgronomistProfile {
  id: string;
  fullName: string;
  title: string;
  profileImage: string;
  specialties: string[];
  stats: {
    rating: number;
    totalConsultations: number;
  };
  availability: {
    status: 'online' | 'busy' | 'offline';
  };
  contact: {
    phone: string;
    email: string;
  };
}

export interface ConsultationFormData {
  farmerId: string;
  problemTypes: ProblemType[];
  symptoms: string;
  appearanceDate: string | null;
  severity: SeverityLevel;
  crop: string;
  selectedPhotos: any[];
  name?: string;
  phone?: string;
  email?: string;
  plotSize?: number;
  cropType?: string;
  issue?: string;
}
