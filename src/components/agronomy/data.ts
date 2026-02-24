// Types for agronomy module
import { AgronomistProfile } from './types';

export interface Crop {
  id: string;
  name: string;
  variety: string;
  category: string;
  plantingSeason: string;
  harvestSeason: string;
  waterNeed: 'low' | 'medium' | 'high';
  sunNeed: 'low' | 'medium' | 'high';
  soilType: string;
  daysToMaturity: number;
}

export interface Recommendation {
  id: string;
  cropId: string;
  title: string;
  description: string;
  timing: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface ConsultationFormData {
  name: string;
  phone: string;
  email: string;
  plotSize: number;
  cropType: string;
  issue: string;
}

export const SPECIALTY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'cereals', label: 'Cereals' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'pulses', label: 'Pulses' },
];

export const SAMPLE_AGRONOMISTS: AgronomistProfile[] = [
  { 
    id: '1', 
    fullName: 'Dr. Tadesse Bekele', 
    title: 'Senior Agronomist - Cereals Specialist', 
    profileImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    specialties: ['Wheat', 'Teff', 'Barley', 'Sorghum'],
    stats: { rating: 4.8, totalConsultations: 245 },
    availability: { status: 'online' },
    contact: { phone: '+251 91 123 4567', email: 'tadesse@agrospace.com' }
  },
  { 
    id: '2', 
    fullName: 'Dr. Alemayehu Worku', 
    title: 'Coffee & Cash Crops Expert', 
    profileImage: 'https://randomuser.me/api/portraits/men/2.jpg',
    specialties: ['Coffee', 'Avocado', 'Mango', 'Banana'],
    stats: { rating: 4.9, totalConsultations: 312 },
    availability: { status: 'busy' },
    contact: { phone: '+251 92 234 5678', email: 'alem@agrospace.com' }
  },
  { 
    id: '3', 
    fullName: 'Dr. Belete Haile', 
    title: 'Vegetable & Horticulture Specialist', 
    profileImage: 'https://randomuser.me/api/portraits/men/3.jpg',
    specialties: ['Tomato', 'Onion', 'Potato', 'Pepper'],
    stats: { rating: 4.7, totalConsultations: 189 },
    availability: { status: 'online' },
    contact: { phone: '+251 93 345 6789', email: 'belete@agrospace.com' }
  },
];

export const SAMPLE_CROPS: Crop[] = [
  {
    id: '1',
    name: 'Wheat',
    variety: 'Dashen',
    category: 'cereals',
    plantingSeason: 'July-August',
    harvestSeason: 'December-January',
    waterNeed: 'medium',
    sunNeed: 'high',
    soilType: 'Loam',
    daysToMaturity: 120,
  },
  {
    id: '2',
    name: 'Teff',
    variety: 'Magna',
    category: 'cereals',
    plantingSeason: 'July-August',
    harvestSeason: 'November-December',
    waterNeed: 'medium',
    sunNeed: 'high',
    soilType: 'Clay',
    daysToMaturity: 100,
  },
  {
    id: '3',
    name: 'Coffee',
    variety: 'Limu G2',
    category: 'coffee',
    plantingSeason: 'June-July',
    harvestSeason: 'October-December',
    waterNeed: 'high',
    sunNeed: 'medium',
    soilType: 'Volcanic',
    daysToMaturity: 365,
  },
  {
    id: '4',
    name: 'Corn',
    variety: 'BH-540',
    category: 'cereals',
    plantingSeason: 'May-June',
    harvestSeason: 'September-October',
    waterNeed: 'high',
    sunNeed: 'high',
    soilType: 'Loam',
    daysToMaturity: 90,
  },
];
