import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, ChevronLeft, Plus, Download, Printer, Search, Leaf, Droplets, Bug, TestTube, Scissors, Tractor, MapPin,
  CalendarDays, Sprout, X, Star, Info, AlertTriangle, FileText, Sun, Bell, Clock, ChevronRight, ChevronDown,
  AlertCircle, Check, Mail, Phone, MapPinned, User, Globe
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

// ==========================================
// TYPES
// ==========================================

type CropFamily = 'cereals' | 'legumes' | 'vegetables' | 'fruits' | 'tubers' | 'beverage' | 'oilseeds' | 'spices' | 'fibers' | 'others';
type SoilType = 'clay' | 'sandy' | 'loamy' | 'volcanic' | 'alluvial';
type WaterNeed = 'low' | 'medium' | 'high';
type SunNeed = 'full' | 'partial' | 'shade';
type SeverityLevel = 'light' | 'moderate' | 'severe';
type ReminderType = '1day' | '3days' | '1week' | '1month';

interface Reminder {
  type: ReminderType;
  daysBefore: number;
  sent: boolean;
}

interface GrowthStage {
  stageEn: string;
  durationDays: number;
  activities: string[];
}

interface HarvestInfo {
  yieldPerHa: number;
  method: string;
  storage: string;
  indicators: string[];
}

interface ClimateRequirement {
  altitudeMin: number;
  altitudeMax: number;
  tempMin: number;
  tempMax: number;
  rainfallMin: number;
  rainfallMax: number;
}

interface Disease {
  nameEn: string;
  scientificName: string;
  symptoms: string;
  treatment: string;
  severity: SeverityLevel;
}

interface Pest {
  nameEn: string;
  scientificName: string;
  description: string;
  damage: string;
  control: string;
}

interface CropGuide {
  id: string;
  name: string;
  scientificName: string;
  family: CropFamily;
  description: string;
  climate: ClimateRequirement;
  soilType: SoilType[];
  phMin: number;
  phMax: number;
  waterNeed: WaterNeed;
  sunNeed: SunNeed;
  daysToMaturity: number;
  plantingSeason: string;
  harvestSeason: string;
  growthStages: GrowthStage[];
  commonDiseases: Disease[];
  commonPests: Pest[];
  harvest: HarvestInfo;
  imageColor: string;
  region: string[];
}

interface Farmer {
  id: string;
  name: string;
  location: string;
  crop: string;
  totalHa: number;
}

interface Activity {
  id: string;
  farmerId: string;
  farmerName: string;
  category: keyof typeof ACTIVITY_CATEGORIES;
  startDate: string;
  endDate: string;
  notes: string;
  reminders: Reminder[];
  createdAt: string;
}

interface Notification {
  id: string;
  activityId: string;
  activityName: string;
  farmerName: string;
  message: string;
  daysBefore: number;
  read: boolean;
  createdAt: string;
}

// ==========================================
// CONSTANTES
// ==========================================

const CROP_FAMILIES = [
  { id: 'cereals', name: 'Cereals' },
  { id: 'legumes', name: 'Legumes' },
  { id: 'vegetables', name: 'Vegetables' },
  { id: 'fruits', name: 'Fruits' },
  { id: 'tubers', name: 'Tubers' },
  { id: 'beverage', name: 'Beverage Crops' },
  { id: 'oilseeds', name: 'Oilseeds' },
  { id: 'spices', name: 'Spices' },
  { id: 'fibers', name: 'Fiber Crops' },
  { id: 'others', name: 'Others' }
];

const ACTIVITY_CATEGORIES = {
  soil_testing: { label: 'Soil Testing', color: '#e5e7eb', darkColor: '#6b7280', icon: TestTube },
  planting: { label: 'Planting', color: '#86efac', darkColor: '#22c55e', icon: Sprout },
  irrigation: { label: 'Irrigation', color: '#bfdbfe', darkColor: '#3b82f6', icon: Droplets },
  fertilization: { label: 'Fertilization', color: '#ddd6fe', darkColor: '#8b5cf6', icon: TestTube },
  pest_control: { label: 'Pest Control', color: '#fecaca', darkColor: '#ef4444', icon: Bug },
  pruning: { label: 'Pruning', color: '#fbcfe8', darkColor: '#ec4899', icon: Scissors },
  harvesting: { label: 'Harvesting', color: '#fed7aa', darkColor: '#f59e0b', icon: Tractor },
  maintenance: { label: 'Maintenance', color: '#cffafe', darkColor: '#14b8a6', icon: Tractor },
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Days of the week for week view
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const REMINDER_OPTIONS = [
  { type: '1day', label: '1 day before', days: 1 },
  { type: '3days', label: '3 days before', days: 3 },
  { type: '1week', label: '1 week before', days: 7 },
  { type: '1month', label: '1 month before', days: 30 },
];

// ==========================================
// DONNÉES EXEMPLES
// ==========================================

const FARMERS: Farmer[] = [
  { id: 'FARM-001', name: 'Abebe Bekele', location: 'Oromia', crop: 'Maize', totalHa: 2.5 },
  { id: 'FARM-002', name: 'Tigist Alemu', location: 'Amhara', crop: 'Wheat', totalHa: 5.0 },
  { id: 'FARM-003', name: 'Dawit Yohannes', location: 'SNNPR', crop: 'Coffee', totalHa: 3.5 },
  { id: 'FARM-004', name: 'Muluneh Tadesse', location: 'Oromia', crop: 'Teff', totalHa: 8.0 },
  { id: 'FARM-005', name: 'Aberash Mekonnen', location: 'Tigray', crop: 'Barley', totalHa: 4.5 },
];

// ==========================================
// 100 CROPS DATABASE
// ==========================================

const CROPS: CropGuide[] = [
  // Cereals (1-20)
  {
    id: 'crop-001',
    name: 'Teff',
    scientificName: 'Eragrostis tef',
    family: 'cereals',
    description: 'Teff is an annual grass, a species of lovegrass native to the Horn of Africa. It is cultivated for its edible seeds.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 15, tempMax: 27, rainfallMin: 500, rainfallMax: 1200 },
    soilType: ['loamy', 'clay'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'June to July',
    harvestSeason: 'October to November',
    growthStages: [
      { stageEn: 'Germination', durationDays: 7, activities: ['Soil preparation', 'Sowing'] },
      { stageEn: 'Vegetative', durationDays: 60, activities: ['Fertilization', 'Weeding'] },
      { stageEn: 'Flowering', durationDays: 30, activities: ['Irrigation'] },
      { stageEn: 'Grain filling', durationDays: 23, activities: ['Protection'] }
    ],
    commonDiseases: [
      { nameEn: 'Rust', scientificName: 'Uromyces eragrostidis', symptoms: 'Brown spots on leaves', treatment: 'Fungicide application', severity: 'moderate' }
    ],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual harvesting', storage: 'Dry place', indicators: ['Golden color', 'Dry stalks'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-002',
    name: 'Maize',
    scientificName: 'Zea mays',
    family: 'cereals',
    description: 'Maize, also known as corn, is a cereal grain first domesticated by indigenous peoples in southern Mexico.',
    climate: { altitudeMin: 1000, altitudeMax: 2400, tempMin: 20, tempMax: 30, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 140,
    plantingSeason: 'March to April',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 4000, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-003',
    name: 'Wheat',
    scientificName: 'Triticum aestivum',
    family: 'cereals',
    description: 'Wheat is a grass widely cultivated for its seed, a cereal grain which is a worldwide staple food.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 15, tempMax: 25, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy', 'clay'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'June to July',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 3000, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Golden'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-004',
    name: 'Barley',
    scientificName: 'Hordeum vulgare',
    family: 'cereals',
    description: 'Barley is a member of the grass family, a major cereal grain.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 10, tempMax: 25, rainfallMin: 400, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2500, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-005',
    name: 'Sorghum',
    scientificName: 'Sorghum bicolor',
    family: 'cereals',
    description: 'Sorghum is a cereal grain cultivated in warmer climates worldwide.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 20, tempMax: 35, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy', 'sandy'],
    phMin: 5.5, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 3000, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-006',
    name: 'Millet',
    scientificName: 'Eleusine coracana',
    family: 'cereals',
    description: 'Finger millet is an annual herbaceous plant widely grown as a cereal crop.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 18, tempMax: 30, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-007',
    name: 'Oats',
    scientificName: 'Avena sativa',
    family: 'cereals',
    description: 'Oats are a species of cereal grain grown for their seed.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 10, tempMax: 22, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 110,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2200, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-008',
    name: 'Rye',
    scientificName: 'Secale cereale',
    family: 'cereals',
    description: 'Rye is a grass grown extensively as a grain, a cover crop and a forage crop.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 8, tempMax: 20, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy', 'sandy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-009',
    name: 'Triticale',
    scientificName: 'Triticosecale',
    family: 'cereals',
    description: 'Triticale is a hybrid of wheat and rye.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 10, tempMax: 25, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 115,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2800, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-010',
    name: 'Fonio',
    scientificName: 'Digitaria exilis',
    family: 'cereals',
    description: 'Fonio is a tiny cereal grain grown in West Africa.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 22, tempMax: 32, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'May to June',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1000, method: 'Manual', storage: 'Dry place', indicators: ['Dry'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR']
  },

  // Legumes (11-25)
  {
    id: 'crop-011',
    name: 'Faba Bean',
    scientificName: 'Vicia faba',
    family: 'legumes',
    description: 'Faba bean is a species of flowering plant in the vetch family.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 15, tempMax: 25, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['clay', 'loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 130,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-012',
    name: 'Chickpea',
    scientificName: 'Cicer arietinum',
    family: 'legumes',
    description: 'Chickpea is an annual legume of the family Fabaceae.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 18, tempMax: 28, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'June to July',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1800, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-013',
    name: 'Lentil',
    scientificName: 'Lens culinaris',
    family: 'legumes',
    description: 'Lentil is an edible legume. It is an annual plant known for its lens-shaped seeds.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 15, tempMax: 25, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'June to July',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-014',
    name: 'Pea',
    scientificName: 'Pisum sativum',
    family: 'legumes',
    description: 'Pea is a small, spherical seed or the pod of the plant.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 10, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'May to June',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1600, method: 'Manual', storage: 'Cool place', indicators: ['Full pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-015',
    name: 'Soybean',
    scientificName: 'Glycine max',
    family: 'legumes',
    description: 'Soybean is a species of legume native to East Asia.',
    climate: { altitudeMin: 1000, altitudeMax: 2200, tempMin: 20, tempMax: 30, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2500, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Yellow pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-016',
    name: 'Common Bean',
    scientificName: 'Phaseolus vulgaris',
    family: 'legumes',
    description: 'Common bean is a herbaceous annual plant domesticated independently in ancient Mesoamerica.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'March to April',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1800, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-017',
    name: 'Cowpea',
    scientificName: 'Vigna unguiculata',
    family: 'legumes',
    description: 'Cowpea is a legume cultivated for its edible beans.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 32, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'April to May',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-018',
    name: 'Pigeon Pea',
    scientificName: 'Cajanus cajan',
    family: 'legumes',
    description: 'Pigeon pea is a perennial legume from the family Fabaceae.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 32, rainfallMin: 600, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 150,
    plantingSeason: 'April to May',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1200, method: 'Manual', storage: 'Dry place', indicators: ['Brown pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-019',
    name: 'Mung Bean',
    scientificName: 'Vigna radiata',
    family: 'legumes',
    description: 'Mung bean is a plant species in the legume family.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 32, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 70,
    plantingSeason: 'March to April',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1200, method: 'Manual', storage: 'Dry place', indicators: ['Black pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-020',
    name: 'Lupin',
    scientificName: 'Lupinus albus',
    family: 'legumes',
    description: 'Lupin is a legume cultivated for its edible beans.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1800, method: 'Manual', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },

  // Vegetables (21-35)
  {
    id: 'crop-021',
    name: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    family: 'vegetables',
    description: 'Tomato is an edible berry of the plant, widely consumed as a vegetable.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 70,
    plantingSeason: 'February to March',
    harvestSeason: 'May to June',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Red color'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-022',
    name: 'Onion',
    scientificName: 'Allium cepa',
    family: 'vegetables',
    description: 'Onion is a vegetable bulb used widely in cooking.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 13, tempMax: 25, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy', 'sandy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'September to October',
    harvestSeason: 'January to February',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Dry place', indicators: ['Dried tops'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-023',
    name: 'Potato',
    scientificName: 'Solanum tuberosum',
    family: 'vegetables',
    description: 'Potato is a starchy tuber of the plant, a staple food in many countries.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy', 'sandy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'February to March',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool, dark place', indicators: ['Yellowing leaves'] },
    imageColor: '#a16207',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-024',
    name: 'Cabbage',
    scientificName: 'Brassica oleracea',
    family: 'vegetables',
    description: 'Cabbage is a leafy green vegetable grown for its dense-leaved heads.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 30000, method: 'Manual', storage: 'Cool place', indicators: ['Firm head'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-025',
    name: 'Carrot',
    scientificName: 'Daucus carota',
    family: 'vegetables',
    description: 'Carrot is a root vegetable, typically orange in color.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Orange color'] },
    imageColor: '#f97316',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-026',
    name: 'Lettuce',
    scientificName: 'Lactuca sativa',
    family: 'vegetables',
    description: 'Lettuce is an annual plant of the daisy family, grown for its leaves.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 15, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 60,
    plantingSeason: 'August to September',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Full leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-027',
    name: 'Spinach',
    scientificName: 'Spinacia oleracea',
    family: 'vegetables',
    description: 'Spinach is a leafy green flowering plant native to central and western Asia.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 15, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 45,
    plantingSeason: 'August to September',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 12000, method: 'Manual', storage: 'Cool place', indicators: ['Large leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-028',
    name: 'Pepper',
    scientificName: 'Capsicum annuum',
    family: 'vegetables',
    description: 'Pepper is a fruiting plant cultivated for its spicy fruits.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'February to March',
    harvestSeason: 'May to June',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Red/Green color'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-029',
    name: 'Eggplant',
    scientificName: 'Solanum melongena',
    family: 'vegetables',
    description: 'Eggplant is a plant species in the nightshade family grown for its edible fruit.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 30, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'February to March',
    harvestSeason: 'May to June',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool place', indicators: ['Purple color'] },
    imageColor: '#9333ea',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-030',
    name: 'Cucumber',
    scientificName: 'Cucumis sativus',
    family: 'vegetables',
    description: 'Cucumber is a widely cultivated creeping vine plant in the Cucurbitaceae family.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy', 'sandy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 60,
    plantingSeason: 'February to March',
    harvestSeason: 'April to May',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Green color'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-031',
    name: 'Pumpkin',
    scientificName: 'Cucurbita pepo',
    family: 'vegetables',
    description: 'Pumpkin is a cultivar of winter squash, round with smooth, ribbed skin.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'March to April',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 30000, method: 'Manual', storage: 'Dry place', indicators: ['Orange color'] },
    imageColor: '#f97316',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-032',
    name: 'Zucchini',
    scientificName: 'Cucurbita pepo',
    family: 'vegetables',
    description: 'Zucchini is a summer squash which can reach nearly 1 meter in length.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 55,
    plantingSeason: 'February to March',
    harvestSeason: 'April to May',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool place', indicators: ['Green color'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-033',
    name: 'Cauliflower',
    scientificName: 'Brassica oleracea',
    family: 'vegetables',
    description: 'Cauliflower is one of several vegetables in the species Brassica oleracea.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['White head'] },
    imageColor: '#f8fafc',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-034',
    name: 'Broccoli',
    scientificName: 'Brassica oleracea',
    family: 'vegetables',
    description: 'Broccoli is an edible green plant in the cabbage family.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 18000, method: 'Manual', storage: 'Cool place', indicators: ['Green head'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-035',
    name: 'Celery',
    scientificName: 'Apium graveolens',
    family: 'vegetables',
    description: 'Celery is a marshland plant in the family Apiaceae grown as a vegetable.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool place', indicators: ['Tall stalks'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },

  // Fruits (36-50)
  {
    id: 'crop-036',
    name: 'Apple',
    scientificName: 'Malus domestica',
    family: 'fruits',
    description: 'Apple is a sweet, edible fruit produced by an apple tree.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 10, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Red color'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-037',
    name: 'Banana',
    scientificName: 'Musa acuminata',
    family: 'fruits',
    description: 'Banana is an elongated, edible fruit produced by large herbaceous plants.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 22, tempMax: 32, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 365,
    plantingSeason: 'March to April',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 30000, method: 'Manual', storage: 'Room temperature', indicators: ['Yellow color'] },
    imageColor: '#eab308',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-038',
    name: 'Orange',
    scientificName: 'Citrus sinensis',
    family: 'fruits',
    description: 'Orange is a fruit of the citrus species in the family Rutaceae.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 240,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool place', indicators: ['Orange color'] },
    imageColor: '#f97316',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-039',
    name: 'Mango',
    scientificName: 'Mangifera indica',
    family: 'fruits',
    description: 'Mango is a stone fruit produced by the tropical tree Mangifera indica.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 22, tempMax: 32, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'February to March',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Room temperature', indicators: ['Yellow color'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-040',
    name: 'Papaya',
    scientificName: 'Carica papaya',
    family: 'fruits',
    description: 'Papaya is a tropical fruit grown for its sweet, orange flesh.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 22, tempMax: 32, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 270,
    plantingSeason: 'March to April',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 40000, method: 'Manual', storage: 'Cool place', indicators: ['Yellow-orange'] },
    imageColor: '#f97316',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-041',
    name: 'Avocado',
    scientificName: 'Persea americana',
    family: 'fruits',
    description: 'Avocado is a tree, native to south-central Mexico, classified as a flowering plant.',
    climate: { altitudeMin: 1000, altitudeMax: 2200, tempMin: 18, tempMax: 28, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 365,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Room temperature', indicators: ['Dark skin'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-042',
    name: 'Pineapple',
    scientificName: 'Ananas comosus',
    family: 'fruits',
    description: 'Pineapple is a tropical plant with edible multiple fruit.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 30, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.0, phMax: 6.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 540,
    plantingSeason: 'March to April',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 50000, method: 'Manual', storage: 'Cool place', indicators: ['Yellow color'] },
    imageColor: '#eab308',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-043',
    name: 'Strawberry',
    scientificName: 'Fragaria × ananassa',
    family: 'fruits',
    description: 'Strawberry is a widely grown hybrid species of the genus Fragaria.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 600, rainfallMax: 1000 },
    soilType: ['loamy', 'sandy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Red color'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-044',
    name: 'Grape',
    scientificName: 'Vitis vinifera',
    family: 'fruits',
    description: 'Grape is a fruit, botanically a berry, of the deciduous woody vines.',
    climate: { altitudeMin: 1000, altitudeMax: 2200, tempMin: 15, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy', 'sandy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Purple/Green'] },
    imageColor: '#9333ea',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-045',
    name: 'Watermelon',
    scientificName: 'Citrullus lanatus',
    family: 'fruits',
    description: 'Watermelon is a flowering plant with a large, sweet fruit.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'February to March',
    harvestSeason: 'May to June',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 40000, method: 'Manual', storage: 'Cool place', indicators: ['Green skin'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-046',
    name: 'Lemon',
    scientificName: 'Citrus limon',
    family: 'fruits',
    description: 'Lemon is a species of small evergreen tree in the flowering plant family Rutaceae.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 240,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Yellow color'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-047',
    name: 'Peach',
    scientificName: 'Prunus persica',
    family: 'fruits',
    description: 'Peach is a deciduous tree native to the region of Northwest China.',
    climate: { altitudeMin: 1500, altitudeMax: 2500, tempMin: 12, tempMax: 24, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 18000, method: 'Manual', storage: 'Cool place', indicators: ['Pink color'] },
    imageColor: '#f472b6',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-048',
    name: 'Pear',
    scientificName: 'Pyrus communis',
    family: 'fruits',
    description: 'Pear is a tree and fruit of the genus Pyrus, in the family Rosaceae.',
    climate: { altitudeMin: 1500, altitudeMax: 2600, tempMin: 10, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'February to March',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Yellow color'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-049',
    name: 'Plum',
    scientificName: 'Prunus domestica',
    family: 'fruits',
    description: 'Plum is a fruit of the subgenus Prunus of the genus Prunus.',
    climate: { altitudeMin: 1500, altitudeMax: 2500, tempMin: 12, tempMax: 24, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 170,
    plantingSeason: 'February to March',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 18000, method: 'Manual', storage: 'Cool place', indicators: ['Purple color'] },
    imageColor: '#9333ea',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-050',
    name: 'Cherry',
    scientificName: 'Prunus avium',
    family: 'fruits',
    description: 'Cherry is a fruit that grows on a tree, typically small and round.',
    climate: { altitudeMin: 1500, altitudeMax: 2500, tempMin: 10, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 150,
    plantingSeason: 'February to March',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Red color'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'Amhara', 'Tigray']
  },

  // Tubers (51-60)
  {
    id: 'crop-051',
    name: 'Sweet Potato',
    scientificName: 'Ipomoea batatas',
    family: 'tubers',
    description: 'Sweet potato is a dicotyledonous plant that belongs to the morning glory family.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 18, tempMax: 28, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'March to April',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Dry place', indicators: ['Mature tubers'] },
    imageColor: '#f97316',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-052',
    name: 'Cassava',
    scientificName: 'Manihot esculenta',
    family: 'tubers',
    description: 'Cassava is a woody shrub native to South America, extensively cultivated as an annual crop.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 32, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 300,
    plantingSeason: 'April to May',
    harvestSeason: 'January to February',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Ground', indicators: ['Mature roots'] },
    imageColor: '#a16207',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-053',
    name: 'Yam',
    scientificName: 'Dioscorea alata',
    family: 'tubers',
    description: 'Yam is a tuber vegetable that is native to Africa and Asia.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 30, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 270,
    plantingSeason: 'March to April',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Dry place', indicators: ['Mature tubers'] },
    imageColor: '#a16207',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-054',
    name: 'Taro',
    scientificName: 'Colocasia esculenta',
    family: 'tubers',
    description: 'Taro is a root vegetable grown for its edible corms and leaves.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 1000, rainfallMax: 2000 },
    soilType: ['loamy', 'clay'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'high', sunNeed: 'partial',
    daysToMaturity: 240,
    plantingSeason: 'March to April',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Mature corms'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-055',
    name: 'Enset',
    scientificName: 'Ensete ventricosum',
    family: 'tubers',
    description: 'Enset, also known as false banana, is a plant in the family Musaceae.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 15, tempMax: 25, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 730,
    plantingSeason: 'March to April',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 30000, method: 'Manual', storage: 'Underground', indicators: ['Mature plant'] },
    imageColor: '#22c55e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-056',
    name: 'Potato (Irish)',
    scientificName: 'Solanum tuberosum',
    family: 'tubers',
    description: 'Irish potato is a starchy tuber widely cultivated in cool climates.',
    climate: { altitudeMin: 1500, altitudeMax: 3000, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'February to March',
    harvestSeason: 'June to July',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool, dark', indicators: ['Yellowing leaves'] },
    imageColor: '#a16207',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-057',
    name: 'Carrot',
    scientificName: 'Daucus carota',
    family: 'tubers',
    description: 'Carrot is a root vegetable, typically orange in color.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 80,
    plantingSeason: 'August to September',
    harvestSeason: 'November to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Orange color'] },
    imageColor: '#f97316',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-058',
    name: 'Beetroot',
    scientificName: 'Beta vulgaris',
    family: 'tubers',
    description: 'Beetroot is the taproot portion of a beet plant.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 22, rainfallMin: 500, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 70,
    plantingSeason: 'August to September',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 25000, method: 'Manual', storage: 'Cool place', indicators: ['Red color'] },
    imageColor: '#dc2626',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-059',
    name: 'Radish',
    scientificName: 'Raphanus sativus',
    family: 'tubers',
    description: 'Radish is an edible root vegetable of the family Brassicaceae.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 15, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy', 'sandy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 30,
    plantingSeason: 'August to September',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Cool place', indicators: ['Root size'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-060',
    name: 'Turnip',
    scientificName: 'Brassica rapa',
    family: 'tubers',
    description: 'Turnip is a root vegetable commonly grown in temperate climates.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 12, tempMax: 22, rainfallMin: 500, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 60,
    plantingSeason: 'August to September',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 20000, method: 'Manual', storage: 'Cool place', indicators: ['Root size'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },

  // Beverage crops (61-65)
  {
    id: 'crop-061',
    name: 'Coffee (Arabica)',
    scientificName: 'Coffea arabica',
    family: 'beverage',
    description: 'Arabica coffee is a species of coffee believed to be the first species of coffee to be cultivated.',
    climate: { altitudeMin: 1300, altitudeMax: 2200, tempMin: 15, tempMax: 24, rainfallMin: 1200, rainfallMax: 2000 },
    soilType: ['loamy', 'volcanic'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'October to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Red cherries'] },
    imageColor: '#854d0e',
    region: ['Oromia', 'SNNPR', 'Sidama']
  },
  {
    id: 'crop-062',
    name: 'Coffee (Robusta)',
    scientificName: 'Coffea canephora',
    family: 'beverage',
    description: 'Robusta coffee is a species of coffee that has its origins in central and western sub-Saharan Africa.',
    climate: { altitudeMin: 500, altitudeMax: 1300, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 730,
    plantingSeason: 'April to May',
    harvestSeason: 'October to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Red cherries'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-063',
    name: 'Tea',
    scientificName: 'Camellia sinensis',
    family: 'beverage',
    description: 'Tea is an aromatic beverage prepared by pouring hot water over cured leaves of the Camellia sinensis plant.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy', 'volcanic'],
    phMin: 5.0, phMax: 6.0,
    waterNeed: 'high', sunNeed: 'partial',
    daysToMaturity: 730,
    plantingSeason: 'June to July',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Young leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-064',
    name: 'Cocoa',
    scientificName: 'Theobroma cacao',
    family: 'beverage',
    description: 'Cocoa is the dried and fully fermented fatty seed of Theobroma cacao.',
    climate: { altitudeMin: 500, altitudeMax: 1000, tempMin: 22, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'partial',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1000, method: 'Manual', storage: 'Dry place', indicators: ['Yellow pods'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-065',
    name: 'Hops',
    scientificName: 'Humulus lupulus',
    family: 'beverage',
    description: 'Hops are the flowers of the hop plant, used as a flavoring and stability agent in beer.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 12, tempMax: 22, rainfallMin: 600, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'March to April',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Mature cones'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },

  // Oilseeds (66-75)
  {
    id: 'crop-066',
    name: 'Niger Seed',
    scientificName: 'Guizotia abyssinica',
    family: 'oilseeds',
    description: 'Niger seed is an oilseed crop native to Ethiopia, grown for its edible oil.',
    climate: { altitudeMin: 1500, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 800, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'June to July',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1000, method: 'Manual', storage: 'Dry place', indicators: ['Dry heads'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-067',
    name: 'Sunflower',
    scientificName: 'Helianthus annuus',
    family: 'oilseeds',
    description: 'Sunflower is a tall plant cultivated for its edible oil and seeds.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 18, tempMax: 28, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 110,
    plantingSeason: 'March to April',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Drooping heads'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-068',
    name: 'Sesame',
    scientificName: 'Sesamum indicum',
    family: 'oilseeds',
    description: 'Sesame is a flowering plant grown for its edible seeds, which are rich in oil.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['sandy', 'loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 800, method: 'Manual', storage: 'Dry place', indicators: ['Dry capsules'] },
    imageColor: '#a16207',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-069',
    name: 'Rapeseed',
    scientificName: 'Brassica napus',
    family: 'oilseeds',
    description: 'Rapeseed is grown for the production of animal feed, vegetable oil, and biodiesel.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 12, tempMax: 22, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 140,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Dry pods'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-070',
    name: 'Flax',
    scientificName: 'Linum usitatissimum',
    family: 'oilseeds',
    description: 'Flax is grown for its seeds (linseed) and for its fibers.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 12, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1200, method: 'Manual', storage: 'Dry place', indicators: ['Dry capsules'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-071',
    name: 'Castor Bean',
    scientificName: 'Ricinus communis',
    family: 'oilseeds',
    description: 'Castor bean is a plant cultivated for its seeds, which are the source of castor oil.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 30, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'April to May',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Dry spikes'] },
    imageColor: '#854d0e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-072',
    name: 'Groundnut',
    scientificName: 'Arachis hypogaea',
    family: 'oilseeds',
    description: 'Groundnut, also known as peanut, is a legume crop grown for its edible seeds.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 30, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Yellowing leaves'] },
    imageColor: '#eab308',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-073',
    name: 'Safflower',
    scientificName: 'Carthamus tinctorius',
    family: 'oilseeds',
    description: 'Safflower is a highly branched, herbaceous, thistle-like annual plant.',
    climate: { altitudeMin: 1000, altitudeMax: 2200, tempMin: 15, tempMax: 28, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 130,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1200, method: 'Manual', storage: 'Dry place', indicators: ['Dry flowers'] },
    imageColor: '#ef4444',
    region: ['Oromia', 'Amhara']
  },
  {
    id: 'crop-074',
    name: 'Oil Palm',
    scientificName: 'Elaeis guineensis',
    family: 'oilseeds',
    description: 'Oil palm is a tropical palm tree cultivated for its oil-producing fruits.',
    climate: { altitudeMin: 500, altitudeMax: 1000, tempMin: 22, tempMax: 32, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Process quickly', indicators: ['Red fruits'] },
    imageColor: '#22c55e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-075',
    name: 'Coconut',
    scientificName: 'Cocos nucifera',
    family: 'oilseeds',
    description: 'Coconut is a tropical palm tree grown for its fruit, which provides oil, milk, and meat.',
    climate: { altitudeMin: 500, altitudeMax: 1000, tempMin: 22, tempMax: 32, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['sandy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 1460,
    plantingSeason: 'Year round',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 8000, method: 'Manual', storage: 'Dry place', indicators: ['Brown husk'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },

  // Spices (76-85)
  {
    id: 'crop-076',
    name: 'Black Pepper',
    scientificName: 'Piper nigrum',
    family: 'spices',
    description: 'Black pepper is a flowering vine cultivated for its fruit, which is dried and used as a spice.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 730,
    plantingSeason: 'April to May',
    harvestSeason: 'October to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 800, method: 'Manual', storage: 'Dry place', indicators: ['Red berries'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-077',
    name: 'Turmeric',
    scientificName: 'Curcuma longa',
    family: 'spices',
    description: 'Turmeric is a flowering plant of the ginger family, the rhizomes of which are used in cooking.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 270,
    plantingSeason: 'April to May',
    harvestSeason: 'January to February',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 5000, method: 'Manual', storage: 'Dry place', indicators: ['Yellow rhizomes'] },
    imageColor: '#f97316',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-078',
    name: 'Ginger',
    scientificName: 'Zingiber officinale',
    family: 'spices',
    description: 'Ginger is a flowering plant whose rhizome, ginger root, is widely used as a spice.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 240,
    plantingSeason: 'April to May',
    harvestSeason: 'December to January',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 8000, method: 'Manual', storage: 'Cool place', indicators: ['Mature rhizomes'] },
    imageColor: '#a16207',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-079',
    name: 'Cardamom',
    scientificName: 'Elettaria cardamomum',
    family: 'spices',
    description: 'Cardamom is a spice made from the seeds of several plants in the ginger family.',
    climate: { altitudeMin: 800, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'high', sunNeed: 'partial',
    daysToMaturity: 730,
    plantingSeason: 'April to May',
    harvestSeason: 'October to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 500, method: 'Manual', storage: 'Dry place', indicators: ['Green capsules'] },
    imageColor: '#22c55e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-080',
    name: 'Cinnamon',
    scientificName: 'Cinnamomum verum',
    family: 'spices',
    description: 'Cinnamon is a spice obtained from the inner bark of several tree species.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1000, method: 'Manual', storage: 'Dry place', indicators: ['Brown bark'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-081',
    name: 'Clove',
    scientificName: 'Syzygium aromaticum',
    family: 'spices',
    description: 'Clove is the aromatic flower bud of a tree in the family Myrtaceae.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 1460,
    plantingSeason: 'April to May',
    harvestSeason: 'September to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 500, method: 'Manual', storage: 'Dry place', indicators: ['Pink buds'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-082',
    name: 'Nutmeg',
    scientificName: 'Myristica fragrans',
    family: 'spices',
    description: 'Nutmeg is a spice made from the seed of the nutmeg tree.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'medium', sunNeed: 'partial',
    daysToMaturity: 2190,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 800, method: 'Manual', storage: 'Dry place', indicators: ['Split fruit'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-083',
    name: 'Vanilla',
    scientificName: 'Vanilla planifolia',
    family: 'spices',
    description: 'Vanilla is a spice derived from orchids of the genus Vanilla.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 22, tempMax: 30, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'partial',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'September to December',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 300, method: 'Manual', storage: 'Dry place', indicators: ['Yellow beans'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-084',
    name: 'Coriander',
    scientificName: 'Coriandrum sativum',
    family: 'spices',
    description: 'Coriander is an annual herb in the family Apiaceae, used for its leaves and seeds.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 15, tempMax: 25, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 60,
    plantingSeason: 'August to September',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1000, method: 'Manual', storage: 'Dry place', indicators: ['Dry seeds'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-085',
    name: 'Fenugreek',
    scientificName: 'Trigonella foenum-graecum',
    family: 'spices',
    description: 'Fenugreek is an annual plant in the family Fabaceae, used as a spice and herb.',
    climate: { altitudeMin: 1000, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: 'June to July',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1200, method: 'Manual', storage: 'Dry place', indicators: ['Yellow pods'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },

  // Fiber crops (86-90)
  {
    id: 'crop-086',
    name: 'Cotton',
    scientificName: 'Gossypium hirsutum',
    family: 'fibers',
    description: 'Cotton is a soft, fluffy staple fiber that grows in a boll around the seeds of cotton plants.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.5,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 180,
    plantingSeason: 'April to May',
    harvestSeason: 'October to November',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Open bolls'] },
    imageColor: '#f8fafc',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-087',
    name: 'Sisal',
    scientificName: 'Agave sisalana',
    family: 'fibers',
    description: 'Sisal is an agave that yields a xstiff fiber used in making rope and twine.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Mature leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-088',
    name: 'Jute',
    scientificName: 'Corchorus olitorius',
    family: 'fibers',
    description: 'Jute is a long, soft, shiny vegetable fiber that can be spun into coarse, strong threads.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 1200, rainfallMax: 2000 },
    soilType: ['loamy', 'clay'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'March to April',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2500, method: 'Manual', storage: 'Dry place', indicators: ['Flowering'] },
    imageColor: '#a16207',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-089',
    name: 'Flax (Fiber)',
    scientificName: 'Linum usitatissimum',
    family: 'fibers',
    description: 'Flax is grown for its fibers, which are used to make linen.',
    climate: { altitudeMin: 1500, altitudeMax: 2800, tempMin: 12, tempMax: 22, rainfallMin: 400, rainfallMax: 700 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 100,
    plantingSeason: 'May to June',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Yellow stems'] },
    imageColor: '#eab308',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-090',
    name: 'Hemp',
    scientificName: 'Cannabis sativa',
    family: 'fibers',
    description: 'Hemp is cultivated for its fibers, which are used in textiles, paper, and construction.',
    climate: { altitudeMin: 500, altitudeMax: 2200, tempMin: 15, tempMax: 27, rainfallMin: 500, rainfallMax: 900 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Dry place', indicators: ['Mature stalks'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara']
  },

  // Others (91-100)
  {
    id: 'crop-091',
    name: 'Sugar Cane',
    scientificName: 'Saccharum officinarum',
    family: 'others',
    description: 'Sugarcane is a tall perennial grass cultivated for its sugary stalks.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 1200, rainfallMax: 2000 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 365,
    plantingSeason: 'February to March',
    harvestSeason: 'January to February',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 60000, method: 'Manual/Mechanical', storage: 'Process quickly', indicators: ['Thick stalks'] },
    imageColor: '#22c55e',
    region: ['SNNPR', 'Oromia', 'Amhara']
  },
  {
    id: 'crop-092',
    name: 'Tobacco',
    scientificName: 'Nicotiana tabacum',
    family: 'others',
    description: 'Tobacco is an agricultural product processed from the leaves of plants in the genus Nicotiana.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 28, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'April to May',
    harvestSeason: 'August to September',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Cured', indicators: ['Mature leaves'] },
    imageColor: '#854d0e',
    region: ['Oromia', 'Amhara', 'SNNPR']
  },
  {
    id: 'crop-093',
    name: 'Rubber',
    scientificName: 'Hevea brasiliensis',
    family: 'others',
    description: 'Rubber tree is a tree cultivated for its latex, which is used to produce natural rubber.',
    climate: { altitudeMin: 500, altitudeMax: 1000, tempMin: 22, tempMax: 32, rainfallMin: 1500, rainfallMax: 2500 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 6.5,
    waterNeed: 'high', sunNeed: 'full',
    daysToMaturity: 2190,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Tapping', storage: 'Processed', indicators: ['Mature trees'] },
    imageColor: '#854d0e',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-094',
    name: 'Bamboo',
    scientificName: 'Bambusoideae',
    family: 'others',
    description: 'Bamboo is a fast-growing grass used for construction, furniture, and food.',
    climate: { altitudeMin: 500, altitudeMax: 2800, tempMin: 15, tempMax: 30, rainfallMin: 800, rainfallMax: 2000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 1095,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 10000, method: 'Manual', storage: 'Dry place', indicators: ['Mature culms'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-095',
    name: 'Eucalyptus',
    scientificName: 'Eucalyptus globulus',
    family: 'others',
    description: 'Eucalyptus is a fast-growing tree cultivated for timber, pulp, and essential oils.',
    climate: { altitudeMin: 1000, altitudeMax: 2800, tempMin: 12, tempMax: 25, rainfallMin: 600, rainfallMax: 1200 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 2190,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual/Mechanical', storage: 'Dry place', indicators: ['Mature trees'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Amhara', 'Tigray']
  },
  {
    id: 'crop-096',
    name: 'Chat',
    scientificName: 'Catha edulis',
    family: 'others',
    description: 'Khat is a flowering plant native to the Horn of Africa, cultivated for its stimulating leaves.',
    climate: { altitudeMin: 1500, altitudeMax: 2500, tempMin: 15, tempMax: 25, rainfallMin: 500, rainfallMax: 1000 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 730,
    plantingSeason: 'April to May',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 2000, method: 'Manual', storage: 'Fresh', indicators: ['Young leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'Harar', 'SNNPR']
  },
  {
    id: 'crop-097',
    name: 'Aloe Vera',
    scientificName: 'Aloe barbadensis',
    family: 'others',
    description: 'Aloe vera is a succulent plant species cultivated for its medicinal gel.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 18, tempMax: 30, rainfallMin: 400, rainfallMax: 800 },
    soilType: ['sandy', 'loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 365,
    plantingSeason: 'March to April',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 15000, method: 'Manual', storage: 'Fresh', indicators: ['Thick leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR']
  },
  {
    id: 'crop-098',
    name: 'Moringa',
    scientificName: 'Moringa oleifera',
    family: 'others',
    description: 'Moringa is a fast-growing, drought-tolerant tree cultivated for its nutritious leaves and pods.',
    climate: { altitudeMin: 500, altitudeMax: 1800, tempMin: 18, tempMax: 32, rainfallMin: 500, rainfallMax: 1200 },
    soilType: ['loamy', 'sandy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'low', sunNeed: 'full',
    daysToMaturity: 270,
    plantingSeason: 'March to April',
    harvestSeason: 'Year round',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 10000, method: 'Manual', storage: 'Fresh/Dry', indicators: ['Mature pods'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR', 'Amhara']
  },
  {
    id: 'crop-099',
    name: 'Bixa',
    scientificName: 'Bixa orellana',
    family: 'others',
    description: 'Bixa, also known as achiote, is a shrub cultivated for its red seeds, used as a natural dye.',
    climate: { altitudeMin: 500, altitudeMax: 1500, tempMin: 20, tempMax: 32, rainfallMin: 1000, rainfallMax: 2000 },
    soilType: ['loamy'],
    phMin: 5.5, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 730,
    plantingSeason: 'April to May',
    harvestSeason: 'September to October',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 1500, method: 'Manual', storage: 'Dry place', indicators: ['Red pods'] },
    imageColor: '#ef4444',
    region: ['SNNPR', 'Oromia']
  },
  {
    id: 'crop-100',
    name: 'Stevia',
    scientificName: 'Stevia rebaudiana',
    family: 'others',
    description: 'Stevia is a sweet-tasting plant cultivated for its leaves, which are used as a natural sweetener.',
    climate: { altitudeMin: 500, altitudeMax: 2000, tempMin: 18, tempMax: 28, rainfallMin: 800, rainfallMax: 1500 },
    soilType: ['loamy'],
    phMin: 6.0, phMax: 7.0,
    waterNeed: 'medium', sunNeed: 'full',
    daysToMaturity: 120,
    plantingSeason: 'March to April',
    harvestSeason: 'July to August',
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 3000, method: 'Manual', storage: 'Dry place', indicators: ['Mature leaves'] },
    imageColor: '#22c55e',
    region: ['Oromia', 'SNNPR', 'Amhara']
  }
];

// ==========================================
// NOTIFICATION SYSTEM
// ==========================================

const NotificationCenter = ({ notifications, onMarkAsRead }: { 
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          padding: '10px',
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Bell size={20} color="#166534" />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            background: '#ef4444',
            color: 'white',
            fontSize: '10px',
            padding: '2px 6px',
            borderRadius: '10px',
            minWidth: '18px',
            textAlign: 'center'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              width: '350px',
              maxHeight: '400px',
              overflowY: 'auto',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              border: '1px solid #e2e8f0',
              zIndex: 1000
            }}
          >
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Notifications</h3>
            </div>

            {notifications.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                No notifications
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => onMarkAsRead(notif.id)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #e2e8f0',
                    cursor: 'pointer',
                    background: notif.read ? 'white' : '#f0f9ff',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = notif.read ? 'white' : '#f0f9ff'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <Bell size={14} color={notif.read ? '#94a3b8' : '#166534'} />
                    <span style={{ fontSize: '13px', fontWeight: notif.read ? '400' : '600', color: '#166534' }}>
                      {notif.activityName}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 4px 22px', fontSize: '12px', color: '#64748b' }}>
                    {notif.message}
                  </p>
                  <p style={{ margin: '0 0 0 22px', fontSize: '10px', color: '#94a3b8' }}>
                    {new Date(notif.createdAt).toLocaleDateString()} • {notif.farmerName}
                  </p>
                </div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// ADD ACTIVITY MODAL
// ==========================================

const AddActivityModal = ({ isOpen, onClose, onSave, farmers }: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  farmers: Farmer[];
}) => {
  const [farmerId, setFarmerId] = useState('');
  const [category, setCategory] = useState<keyof typeof ACTIVITY_CATEGORIES>('soil_testing');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [selectedReminders, setSelectedReminders] = useState<ReminderType[]>([]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const farmer = farmers.find(f => f.id === farmerId);
    if (!farmer) return;

    const reminders: Reminder[] = selectedReminders.map(type => ({
      type,
      daysBefore: REMINDER_OPTIONS.find(r => r.type === type)?.days || 0,
      sent: false
    }));

    onSave({
      farmerId,
      farmerName: farmer.name,
      category,
      startDate,
      endDate,
      notes,
      reminders
    });
    onClose();
  };

  const toggleReminder = (type: ReminderType) => {
    setSelectedReminders(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  return (
    <div style={styles.modal.overlay} onClick={onClose}>
      <div style={styles.modal.content} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#166534' }}>
            Add New Activity
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} color="#64748b" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              Farmer *
            </label>
            <select
              value={farmerId}
              onChange={(e) => setFarmerId(e.target.value)}
              required
              style={styles.select}
            >
              <option value="">Select a farmer</option>
              {farmers.map(farmer => (
                <option key={farmer.id} value={farmer.id}>
                  {farmer.name} - {farmer.crop}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              Activity Type *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as keyof typeof ACTIVITY_CATEGORIES)}
              required
              style={styles.select}
            >
              {Object.entries(ACTIVITY_CATEGORIES).map(([key, cat]) => (
                <option key={key} value={key}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              Start Date *
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
              style={{ ...styles.input, padding: '10px' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              End Date *
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
              style={{ ...styles.input, padding: '10px' }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              Reminders
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {REMINDER_OPTIONS.map(option => (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => toggleReminder(option.type as ReminderType)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    border: selectedReminders.includes(option.type as ReminderType) ? '2px solid #166534' : '2px solid #e2e8f0',
                    background: selectedReminders.includes(option.type as ReminderType) ? '#166534' : 'white',
                    color: selectedReminders.includes(option.type as ReminderType) ? 'white' : '#64748b',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  <Clock size={12} style={{ marginRight: '4px', display: 'inline' }} />
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              style={{ ...styles.input, resize: 'vertical' }}
              placeholder="Additional information..."
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={styles.secondaryButton}>
              Cancel
            </button>
            <button type="submit" style={styles.primaryButton}>
              Create Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// ACTIVITY DETAILS MODAL
// ==========================================

const ActivityDetailsModal = ({ activity, onClose, onEdit, onDelete }: {
  activity: Activity | null;
  onClose: () => void;
  onEdit?: (activity: Activity) => void;
  onDelete?: (id: string) => void;
}) => {
  if (!activity) return null;

  const categoryInfo = ACTIVITY_CATEGORIES[activity.category];
  const CategoryIcon = categoryInfo.icon;

  return (
    <div style={styles.modal.overlay} onClick={onClose}>
      <div style={styles.modal.content} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: categoryInfo.darkColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <CategoryIcon size={24} color="white" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#166534' }}>
              {categoryInfo.label}
            </h2>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
              {activity.farmerName}
            </p>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <span style={{ color: '#64748b', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                Period
              </span>
              <span style={{ color: '#166534', fontWeight: '500' }}>
                {activity.startDate} to {activity.endDate}
              </span>
            </div>
            
            {activity.reminders.length > 0 && (
              <div>
                <span style={{ color: '#64748b', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                  Reminders
                </span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {activity.reminders.map(r => (
                    <span key={r.type} style={{
                      padding: '4px 8px',
                      background: '#f1f5f9',
                      borderRadius: '16px',
                      fontSize: '11px',
                      color: '#166534',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Clock size={10} />
                      {REMINDER_OPTIONS.find(o => o.type === r.type)?.label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activity.notes && (
              <div>
                <span style={{ color: '#64748b', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
                  Notes
                </span>
                <p style={{ margin: 0, color: '#166534', fontSize: '14px' }}>{activity.notes}</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {onEdit && (
            <button
              onClick={() => onEdit(activity)}
              style={{ ...styles.secondaryButton, flex: 1 }}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => {
                onDelete(activity.id);
                onClose();
              }}
              style={{ ...styles.secondaryButton, flex: 1, borderColor: '#ef4444', color: '#ef4444' }}
            >
              Delete
            </button>
          )}
          <button onClick={onClose} style={{ ...styles.primaryButton, flex: 1 }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ACTIVITY CALENDAR COMPONENT
// ==========================================

const ActivityCalendar = ({ activities, farmers, onActivityClick }: {
  activities: Activity[];
  farmers: Farmer[];
  onActivityClick: (activity: Activity) => void;
}) => {
  const [expandedFarmers, setExpandedFarmers] = useState<string[]>(farmers.map(f => f.id));
  const [zoomLevel, setZoomLevel] = useState<'month' | 'quarter' | 'year' | 'week'>('month');

  const toggleFarmer = (farmerId: string) => {
    setExpandedFarmers(prev =>
      prev.includes(farmerId)
        ? prev.filter(id => id !== farmerId)
        : [...prev, farmerId]
    );
  };

  const getMonthWidth = () => {
    switch(zoomLevel) {
      case 'month': return '120px';
      case 'quarter': return '80px';
      case 'year': return '40px';
      case 'week': return '180px';
    }
  };

  const getFarmerActivities = (farmerId: string) => {
    return activities.filter(a => a.farmerId === farmerId);
  };

  return (
    <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '8px' }}>
        <button
          onClick={() => setZoomLevel('week')}
          style={{
            padding: '6px 12px',
            borderRadius: '20px',
            border: 'none',
            background: zoomLevel === 'week' ? '#166534' : '#f1f5f9',
            color: zoomLevel === 'week' ? 'white' : '#64748b',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Week
        </button>
        <button
          onClick={() => setZoomLevel('month')}
          style={{
            padding: '6px 12px',
            borderRadius: '20px',
            border: 'none',
            background: zoomLevel === 'month' ? '#166534' : '#f1f5f9',
            color: zoomLevel === 'month' ? 'white' : '#64748b',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Month
        </button>
        <button
          onClick={() => setZoomLevel('quarter')}
          style={{
            padding: '6px 12px',
            borderRadius: '20px',
            border: 'none',
            background: zoomLevel === 'quarter' ? '#166534' : '#f1f5f9',
            color: zoomLevel === 'quarter' ? 'white' : '#64748b',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Quarter
        </button>
        <button
          onClick={() => setZoomLevel('year')}
          style={{
            padding: '6px 12px',
            borderRadius: '20px',
            border: 'none',
            background: zoomLevel === 'year' ? '#166534' : '#f1f5f9',
            color: zoomLevel === 'year' ? 'white' : '#64748b',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Year
        </button>
      </div>

      <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0' }}>
        <div style={{ width: '250px', padding: '12px', background: '#f8fafc', fontWeight: '600', fontSize: '14px', color: '#166534' }}>
          Farmer
        </div>
        <div style={{ flex: 1, display: 'flex' }}>
          {zoomLevel === 'week' ? (
            // Week view - show days of the week
            DAYS_OF_WEEK.map((day, i) => (
              <div
                key={day}
                style={{
                  width: getMonthWidth(),
                  padding: '12px 4px',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#64748b',
                  borderLeft: '1px solid #e2e8f0',
                }}
              >
                {day}
              </div>
            ))
          ) : (
            // Month/Quarter/Year view - show months
            MONTHS.map((month, i) => (
              <div
                key={month}
                style={{
                  width: getMonthWidth(),
                  padding: '12px 4px',
                  textAlign: 'center',
                  fontSize: zoomLevel === 'month' ? '12px' : '10px',
                  fontWeight: '500',
                  color: '#64748b',
                  borderLeft: '1px solid #e2e8f0',
                }}
              >
                {zoomLevel === 'month' ? month : month.substring(0, 3)}
              </div>
            ))
          )}
        </div>
      </div>

      {farmers.map(farmer => {
        const isExpanded = expandedFarmers.includes(farmer.id);
        const farmerActivities = getFarmerActivities(farmer.id);

        return (
          <div key={farmer.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
            <div
              style={{
                display: 'flex',
                background: '#ffffff',
                cursor: 'pointer',
                borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none',
              }}
              onClick={() => toggleFarmer(farmer.id)}
            >
              <div style={{
                width: '250px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <button style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: '#166534' }}>{farmer.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{farmer.crop} • {farmer.totalHa} Ha</div>
                </div>
              </div>
              <div style={{ flex: 1 }} />
            </div>

            {isExpanded && (
              <div style={{ display: 'flex', position: 'relative', minHeight: '60px' }}>
                <div style={{ width: '250px', padding: '12px', background: '#f8fafc' }}>
                  <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b' }}>Activities</div>
                </div>
                <div style={{ flex: 1, position: 'relative', height: '60px' }}>
                  {farmerActivities.map(activity => {
                    const CategoryIcon = ACTIVITY_CATEGORIES[activity.category].icon;
                    const monthWidth = parseInt(getMonthWidth());
                    
                    // Calculate position based on startDate and endDate
                    const startDateObj = new Date(activity.startDate);
                    const endDateObj = new Date(activity.endDate);
                    const startMonth = startDateObj.getMonth();
                    const endMonth = endDateObj.getMonth();
                    const startDay = startDateObj.getDate();
                    const endDay = endDateObj.getDate();
                    
                    // Calculate position and width based on zoom level
                    let startPosition: number;
                    let width: number;
                    
                    if (zoomLevel === 'week') {
                      // For week view, show days
                      startPosition = ((startMonth * 30 + startDay) / 365) * (monthWidth * 12);
                      const totalDays = Math.ceil((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) || 1;
                      width = (totalDays / 7) * monthWidth;
                    } else {
                      startPosition = (startMonth * monthWidth) + ((startDay / 30) * monthWidth);
                      const durationDays = Math.ceil((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) || 1;
                      const durationMonths = durationDays / 30;
                      width = durationMonths * monthWidth;
                    }

                    return (
                      <motion.div
                        key={activity.id}
                        whileHover={{ scale: 1.02 }}
                        style={{
                          position: 'absolute',
                          left: `${startPosition}px`,
                          top: '10px',
                          width: `${width}px`,
                          height: '40px',
                          background: `${ACTIVITY_CATEGORIES[activity.category].color}20`,
                          border: `2px solid ${ACTIVITY_CATEGORIES[activity.category].darkColor}`,
                          borderRadius: '8px',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          overflow: 'hidden',
                        }}
                        onClick={() => onActivityClick(activity)}
                      >
                        <CategoryIcon size={14} color={ACTIVITY_CATEGORIES[activity.category].darkColor} />
                        {width > 50 && (
                          <span style={{
                            fontSize: '11px',
                            fontWeight: '500',
                            color: ACTIVITY_CATEGORIES[activity.category].darkColor,
                            whiteSpace: 'nowrap',
                          }}>
                            {ACTIVITY_CATEGORIES[activity.category].label}
                            {activity.reminders.length > 0 && (
                              <span style={{ marginLeft: '4px' }}>🔔</span>
                            )}
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ==========================================
// CROP DETAIL MODAL
// ==========================================

const CropDetailModal = ({ crop, onClose }: { crop: CropGuide | null; onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'health'>('overview');

  if (!crop) return null;

  return (
    <div style={styles.modal.overlay} onClick={onClose}>
      <div style={{ ...styles.modal.content, maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              background: crop.imageColor || 'linear-gradient(135deg, #166534 0%, #2c5282 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Sprout size={32} color="white" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#166534' }}>{crop.name}</h2>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>{crop.scientificName}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} color="#64748b" />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', marginBottom: '24px' }}>
          {[
            { id: 'overview', label: 'Overview', icon: Info },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'health', label: 'Health', icon: AlertTriangle },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === tab.id ? '3px solid #166534' : '3px solid transparent',
                color: activeTab === tab.id ? '#166534' : '#64748b',
                fontWeight: activeTab === tab.id ? '600' : '500',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
          {activeTab === 'overview' && (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Description</h3>
                <p style={{ color: '#475569', lineHeight: '1.6' }}>{crop.description}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Climate</h4>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <div><span style={{ color: '#64748b' }}>Altitude:</span> {crop.climate.altitudeMin}-{crop.climate.altitudeMax}m</div>
                    <div><span style={{ color: '#64748b' }}>Temperature:</span> {crop.climate.tempMin}-{crop.climate.tempMax}°C</div>
                    <div><span style={{ color: '#64748b' }}>Rainfall:</span> {crop.climate.rainfallMin}-{crop.climate.rainfallMax}mm</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Soil</h4>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    <div><span style={{ color: '#64748b' }}>Type:</span> {crop.soilType.join(', ')}</div>
                    <div><span style={{ color: '#64748b' }}>pH:</span> {crop.phMin}-{crop.phMax}</div>
                    <div><span style={{ color: '#64748b' }}>Maturity:</span> {crop.daysToMaturity} days</div>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Requirements</h3>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Droplets size={16} color="#3b82f6" />
                    <span style={{ fontSize: '14px', color: '#475569' }}>Water: {crop.waterNeed}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sun size={16} color="#f59e0b" />
                    <span style={{ fontSize: '14px', color: '#475569' }}>Sun: {crop.sunNeed}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Growing Regions</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {crop.region.map(r => (
                    <span key={r} style={{
                      padding: '4px 12px',
                      background: '#f1f5f9',
                      borderRadius: '20px',
                      fontSize: '12px',
                      color: '#166534'
                    }}>
                      <MapPin size={12} style={{ marginRight: '4px', display: 'inline' }} />
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div>
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Planting Season</h3>
                <p style={{ color: '#475569' }}>{crop.plantingSeason}</p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Harvest Season</h3>
                <p style={{ color: '#475569' }}>{crop.harvestSeason}</p>
              </div>

              {crop.growthStages.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Growth Stages</h3>
                  {crop.growthStages.map((stage, index) => (
                    <div key={index} style={{
                      background: '#f8fafc',
                      padding: '12px',
                      borderRadius: '8px',
                      marginBottom: '8px',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', color: '#166534' }}>{stage.stageEn}</span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>{stage.durationDays} days</span>
                      </div>
                      {stage.activities.length > 0 && (
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          Activities: {stage.activities.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div style={{ marginTop: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#166534', marginBottom: '12px' }}>Harvest</h3>
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                  <p><span style={{ color: '#64748b' }}>Yield:</span> {crop.harvest.yieldPerHa} kg/ha</p>
                  <p><span style={{ color: '#64748b' }}>Method:</span> {crop.harvest.method}</p>
                  <p><span style={{ color: '#64748b' }}>Storage:</span> {crop.harvest.storage}</p>
                  <p><span style={{ color: '#64748b' }}>Indicators:</span> {crop.harvest.indicators.join(', ')}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'health' && (
            <div>
              {crop.commonDiseases.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#ef4444', marginBottom: '12px' }}>Common Diseases</h3>
                  {crop.commonDiseases.map((disease, index) => (
                    <div key={index} style={{
                      background: '#fef2f2',
                      padding: '16px',
                      borderRadius: '12px',
                      marginBottom: '12px',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: '600', color: '#ef4444' }}>{disease.nameEn}</span>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          background: disease.severity === 'severe' ? '#ef4444' : disease.severity === 'moderate' ? '#f97316' : '#22c55e',
                          color: 'white',
                        }}>
                          {disease.severity}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>{disease.symptoms}</p>
                      <p style={{ fontSize: '12px', color: '#64748b' }}><strong>Treatment:</strong> {disease.treatment}</p>
                    </div>
                  ))}
                </div>
              )}

              {crop.commonPests.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#f97316', marginBottom: '12px' }}>Common Pests</h3>
                  {crop.commonPests.map((pest, index) => (
                    <div key={index} style={{
                      background: '#fff7ed',
                      padding: '16px',
                      borderRadius: '12px',
                      marginBottom: '12px',
                    }}>
                      <div style={{ fontWeight: '600', color: '#f97316', marginBottom: '8px' }}>{pest.nameEn}</div>
                      <p style={{ fontSize: '13px', color: '#475569', marginBottom: '4px' }}>{pest.description}</p>
                      <p style={{ fontSize: '12px', color: '#64748b' }}><strong>Damage:</strong> {pest.damage}</p>
                      <p style={{ fontSize: '12px', color: '#64748b' }}><strong>Control:</strong> {pest.control}</p>
                    </div>
                  ))}
                </div>
              )}

              {crop.commonDiseases.length === 0 && crop.commonPests.length === 0 && (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>
                  No health issues recorded for this crop.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// ADD CROP MODAL
// ==========================================

const AddCropModal = ({ onClose, onSave }: { onClose: () => void; onSave: (crop: CropGuide) => void }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'health'>('overview');
  const [formData, setFormData] = useState<Partial<CropGuide>>({
    name: '',
    scientificName: '',
    family: 'others',
    description: '',
    waterNeed: 'medium',
    sunNeed: 'full',
    daysToMaturity: 90,
    plantingSeason: '',
    harvestSeason: '',
    climate: { altitudeMin: 0, altitudeMax: 0, tempMin: 0, tempMax: 0, rainfallMin: 0, rainfallMax: 0 },
    soilType: ['loamy'],
    phMin: 6.0,
    phMax: 7.0,
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: { yieldPerHa: 0, method: '', storage: '', indicators: [] },
    imageColor: '#166534',
    region: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    
    const newCrop: CropGuide = {
      id: `custom-${Date.now()}`,
      ...formData as CropGuide
    };
    onSave(newCrop);
  };

  return (
    <div style={styles.modal.overlay} onClick={onClose}>
      <div style={{ ...styles.modal.content, maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#166534' }}>Add New Crop</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={24} color="#64748b" />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #e2e8f0', marginBottom: '24px' }}>
          {[
            { id: 'overview', label: 'Overview', icon: Info },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'health', label: 'Health', icon: AlertTriangle },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === tab.id ? '3px solid #166534' : '3px solid transparent',
                color: activeTab === tab.id ? '#166534' : '#64748b',
                fontWeight: activeTab === tab.id ? '600' : '500',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '8px' }}>
            {activeTab === 'overview' && (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Crop Name</label>
                  <input 
                    style={styles.input} 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Maize"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Scientific Name</label>
                  <input 
                    style={styles.input} 
                    value={formData.scientificName} 
                    onChange={e => setFormData({...formData, scientificName: e.target.value})}
                    placeholder="e.g. Zea mays"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Family</label>
                  <select 
                    style={styles.select}
                    value={formData.family}
                    onChange={e => setFormData({...formData, family: e.target.value as CropFamily})}
                  >
                    {CROP_FAMILIES.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Description</label>
                  <textarea 
                    style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }} 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    placeholder="General information about the crop..."
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Water Need</label>
                    <select style={styles.select} value={formData.waterNeed} onChange={e => setFormData({...formData, waterNeed: e.target.value as WaterNeed})}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Sun Need</label>
                    <select style={styles.select} value={formData.sunNeed} onChange={e => setFormData({...formData, sunNeed: e.target.value as SunNeed})}>
                      <option value="full">Full Sun</option>
                      <option value="partial">Partial Shade</option>
                      <option value="shade">Shade</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'calendar' && (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Days to Maturity</label>
                  <input 
                    type="number"
                    style={styles.input} 
                    value={formData.daysToMaturity} 
                    onChange={e => setFormData({...formData, daysToMaturity: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Planting Season</label>
                  <input 
                    style={styles.input} 
                    value={formData.plantingSeason} 
                    onChange={e => setFormData({...formData, plantingSeason: e.target.value})}
                    placeholder="e.g. June to July"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#166534' }}>Harvest Season</label>
                  <input 
                    style={styles.input} 
                    value={formData.harvestSeason} 
                    onChange={e => setFormData({...formData, harvestSeason: e.target.value})}
                    placeholder="e.g. October to November"
                  />
                </div>
              </div>
            )}

            {activeTab === 'health' && (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ padding: '16px', background: '#fef2f2', borderRadius: '12px' }}>
                  <h4 style={{ margin: '0 0 12px', color: '#ef4444', fontWeight: '600' }}>Common Diseases</h4>
                  <p style={{ fontSize: '13px', color: '#64748b' }}>Add disease information in the crop details after creation.</p>
                </div>
                <div style={{ padding: '16px', background: '#fff7ed', borderRadius: '12px' }}>
                  <h4 style={{ margin: '0 0 12px', color: '#f97316', fontWeight: '600' }}>Common Pests</h4>
                  <p style={{ fontSize: '13px', color: '#64748b' }}>Add pest information in the crop details after creation.</p>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
            <button type="button" onClick={onClose} style={styles.secondaryButton}>Cancel</button>
            <button type="submit" style={styles.primaryButton}>Save Crop</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// STYLES
// ==========================================

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1400px',
    margin: '0 auto',
    background: '#f8fafc',
    minHeight: 'calc(100vh - 80px)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '32px',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  headerTitle: {
    margin: 0,
    fontSize: '32px',
    fontWeight: '700',
    color: '#166534',
  },
  headerSubtitle: {
    margin: '8px 0 0',
    color: '#64748b',
    fontSize: '16px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 20px rgba(30, 58, 95, 0.08)',
    border: '1px solid #e2e8f0',
    marginBottom: '24px',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #4CAF50 0%, #166534 100%)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  secondaryButton: {
    background: 'white',
    color: '#166534',
    border: '2px solid #166534',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    background: 'white',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    background: 'white',
    cursor: 'pointer',
  },
  modal: {
    overlay: {
      position: 'fixed' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    content: {
      background: 'white',
      borderRadius: '24px',
      padding: '32px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflow: 'auto',
    },
  },
};

// ==========================================
// MAIN COMPONENT
// ==========================================

interface AgronomyProps {
  plots?: any[];
}

export default function Agronomy({ plots = [] }: AgronomyProps) {
  const [currentTab, setCurrentTab] = useState<'calendar' | 'culture'>('calendar');
  const [currentYear, setCurrentYear] = useState(2024);

  // Custom crops state
  const [customCrops, setCustomCrops] = useState<CropGuide[]>(() => {
    const saved = localStorage.getItem('custom_crops');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAddCropModal, setShowAddCropModal] = useState(false);

  // Combine default crops with custom crops
  const allCrops = useMemo(() => [...CROPS, ...customCrops], [customCrops]);

  // Generate farmers from plots data
  const farmersFromPlots = useMemo(() => {
    return plots.map((plot: any) => ({
      id: plot.faydaId || plot.id,
      name: `${plot.farmerName} ${plot.farmerSurname}`.trim() || 'Unknown Farmer',
      location: plot.locationName || 'Unknown Location',
      crop: plot.crop || 'Unknown',
      totalHa: plot.sizeHa || 0,
    }));
  }, [plots]);

  // Use farmers from plots or fallback to static FARMERS if empty
  const farmers = farmersFromPlots.length > 0 ? farmersFromPlots : FARMERS;
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showActivityDistributionModal, setShowActivityDistributionModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<CropGuide | null>(null);

  // Modals state
  const [showFarmersModal, setShowFarmersModal] = useState(false);
  const [showMonthlyActivitiesModal, setShowMonthlyActivitiesModal] = useState(false);

  // Filter activities for current month
  const currentMonthActivities = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0);

    return activities.filter(activity => {
      const startDate = new Date(activity.startDate);
      const endDate = new Date(activity.endDate);
      return startDate <= endOfMonth && endDate >= startOfMonth;
    });
  }, [activities]);

  // Load saved activities from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('agronomy_activities');
    if (saved) {
      setActivities(JSON.parse(saved));
    }
  }, []);

  // Save activities to localStorage
  useEffect(() => {
    localStorage.setItem('agronomy_activities', JSON.stringify(activities));
  }, [activities]);

  // Save custom crops to localStorage
  useEffect(() => {
    localStorage.setItem('custom_crops', JSON.stringify(customCrops));
  }, [customCrops]);

  // Check for reminders
  useEffect(() => {
    const checkReminders = () => {
      const today = new Date();
      const currentMonth = today.getMonth();
      
      activities.forEach(activity => {
        activity.reminders.forEach(reminder => {
          if (!reminder.sent) {
            const startDateObj = new Date(activity.startDate);
            const reminderMonth = (startDateObj.getMonth() - reminder.daysBefore / 30 + 12) % 12;
            if (Math.abs(reminderMonth - currentMonth) <= 1) {
              // Create notification
              const newNotification: Notification = {
                id: `notif-${Date.now()}-${Math.random()}`,
                activityId: activity.id,
                activityName: ACTIVITY_CATEGORIES[activity.category].label,
                farmerName: activity.farmerName,
                message: `Starts in ${REMINDER_OPTIONS.find(r => r.type === reminder.type)?.label}`,
                daysBefore: reminder.daysBefore,
                read: false,
                createdAt: new Date().toISOString()
              };
              
              setNotifications(prev => [newNotification, ...prev]);
              
              // Mark reminder as sent
              setActivities(prev => prev.map(a => {
                if (a.id === activity.id) {
                  return {
                    ...a,
                    reminders: a.reminders.map(r => 
                      r.type === reminder.type ? { ...r, sent: true } : r
                    )
                  };
                }
                return a;
              }));
            }
          }
        });
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 1000 * 60 * 60); // Check every hour
    return () => clearInterval(interval);
  }, [activities]);

  const handleAddActivity = (newActivity: Omit<Activity, 'id' | 'createdAt'>) => {
    const activity: Activity = {
      ...newActivity,
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    setActivities(prev => [...prev, activity]);
  };

  const handleDeleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    setNotifications(prev => prev.filter(n => n.activityId !== id));
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const stats = useMemo(() => {
    const activityBreakdown = {
      soil_testing: activities.filter(a => a.category === 'soil_testing').length,
      planting: activities.filter(a => a.category === 'planting').length,
      irrigation: activities.filter(a => a.category === 'irrigation').length,
      fertilization: activities.filter(a => a.category === 'fertilization').length,
      pest_control: activities.filter(a => a.category === 'pest_control').length,
      pruning: activities.filter(a => a.category === 'pruning').length,
      harvesting: activities.filter(a => a.category === 'harvesting').length,
      maintenance: activities.filter(a => a.category === 'maintenance').length,
    };
    return {
      totalActivities: activities.length,
      farmers: farmers.length,
      planting: activities.filter(a => a.category === 'planting').length,
      harvesting: activities.filter(a => a.category === 'harvesting').length,
      activityBreakdown,
    };
  }, [activities, farmers]);

  const filteredCrops = allCrops.filter(crop => {
    const matchesFamily = selectedFamily === 'all' || crop.family === selectedFamily;
    const matchesSearch = crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.scientificName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFamily && matchesSearch;
  });

  const getFamilyCount = (family: string) => {
    if (family === 'all') return allCrops.length;
    return allCrops.filter(c => c.family === family).length;
  };

  const renderCultureView = () => (
    <div>

      <div style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: '#64748b' }} />
          <input
            type="text"
            placeholder="Search crops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              ...styles.input,
              paddingLeft: '42px',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSelectedFamily('all')}
            style={{
              padding: '8px 16px',
              borderRadius: '30px',
              border: 'none',
              background: selectedFamily === 'all' ? '#166534' : '#f1f5f9',
              color: selectedFamily === 'all' ? 'white' : '#64748b',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            All ({getFamilyCount('all')})
          </button>
          {CROP_FAMILIES.map(family => (
            <button
              key={family.id}
              onClick={() => setSelectedFamily(family.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '30px',
                border: 'none',
                background: selectedFamily === family.id ? '#166534' : '#f1f5f9',
                color: selectedFamily === family.id ? 'white' : '#64748b',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {family.name} ({getFamilyCount(family.id)})
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
        {filteredCrops.map(crop => (
          <motion.div
            key={crop.id}
            whileHover={{ y: -4 }}
            onClick={() => setSelectedCrop(crop)}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              cursor: 'pointer',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '30px',
              background: crop.imageColor || 'linear-gradient(135deg, #166534 0%, #2c5282 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px',
            }}>
              <Sprout size={30} color="white" />
            </div>
            
            <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: '600', color: '#166534' }}>{crop.name}</h3>
            <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
              {crop.scientificName}
            </p>
            
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              {crop.daysToMaturity} days • {crop.waterNeed} water
            </div>
          </motion.div>
        ))}
      </div>

      {filteredCrops.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Sprout size={48} color="#cbd5e1" />
          <p style={{ margin: '16px 0 0', fontSize: '18px', color: '#64748b' }}>No crops found</p>
          <p style={{ margin: '8px 0 0', fontSize: '14px', color: '#94a3b8' }}>Try a different search</p>
        </div>
      )}

      {selectedCrop && (
        <CropDetailModal
          crop={selectedCrop}
          onClose={() => setSelectedCrop(null)}
        />
      )}

      {showAddCropModal && (
        <AddCropModal
          onClose={() => setShowAddCropModal(false)}
          onSave={(newCrop) => {
            setCustomCrops([...customCrops, newCrop]);
            setShowAddCropModal(false);
          }}
        />
      )}
    </div>
  );

  const tabs = [
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'culture', label: 'Crop Guide', icon: Sprout },
  ];

  return (
    <div style={styles.container}>
      <div style={{ 
        backgroundColor: '#f0fdf4', 
        backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.4)), url("/assets/agronomist-header-bg/agronomy-bg.jpg")',
        backgroundSize: 'cover', 
        backgroundPosition: 'center',
        borderRadius: '16px', 
        padding: '24px', 
        marginBottom: '24px', 
        border: '1px solid #e2e8f0', 
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)' 
      }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', padding: '4px', background: '#f1f5f9', borderRadius: '12px', width: 'fit-content' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                background: currentTab === tab.id ? '#166534' : 'transparent',
                color: currentTab === tab.id ? 'white' : '#64748b',
                fontWeight: '500',
                fontSize: '14px',
                transition: 'all 0.2s',
              }}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {currentTab === 'calendar' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
              <div>
                <h1 style={styles.headerTitle}>Agronomic Calendar</h1>
                <p style={styles.headerSubtitle}>Manage and track farming activities</p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <NotificationCenter 
                  notifications={notifications} 
                  onMarkAsRead={handleMarkNotificationAsRead}
                />
                <button onClick={() => setShowActivityModal(true)} style={styles.primaryButton}>
                  <Plus size={18} />
                  Add Activity
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
              <div 
                style={{ 
                  background: '#f8fafc', 
                  borderRadius: '16px', 
                  padding: '20px', 
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onClick={() => setShowMonthlyActivitiesModal(true)}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '12px' }}>
                    <CalendarDays size={20} color="#166534" />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Total Activities</p>
                    <p style={{ margin: '4px 0 0', fontSize: '24px', fontWeight: '700', color: '#166534' }}>{stats.totalActivities}</p>
                  </div>
                </div>
              </div>
              <div 
                style={{ 
                  background: '#f8fafc', 
                  borderRadius: '16px', 
                  padding: '20px', 
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onClick={() => setShowFarmersModal(true)}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '12px' }}>
                    <User size={20} color="#166534" />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Farmers</p>
                    <p style={{ margin: '4px 0 0', fontSize: '24px', fontWeight: '700', color: '#166534' }}>{stats.farmers}</p>
                  </div>
                </div>
              </div>
              <div 
                style={{ 
                  background: '#f8fafc', 
                  borderRadius: '16px', 
                  padding: '20px', 
                  border: '1px solid #e2e8f0',
                  cursor: 'pointer',
                  transition: 'transform 0.2s'
                }}
                onClick={() => setShowActivityDistributionModal(true)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', background: '#dcfce7', borderRadius: '12px' }}>
                    <Sprout size={20} color="#166534" />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Activity Distribution</p>
                    <p style={{ margin: '4px 0 0', fontSize: '24px', fontWeight: '700', color: '#166534' }}>{stats.totalActivities}</p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => setCurrentYear(y => y - 1)} style={styles.secondaryButton}>
                  <ChevronLeft size={16} />
                </button>
                <span style={{ fontSize: '20px', fontWeight: '600', color: '#166534', minWidth: '80px', textAlign: 'center' }}>
                  {currentYear}
                </span>
                <button onClick={() => setCurrentYear(y => y + 1)} style={styles.secondaryButton}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}

        {currentTab === 'culture' && (
          <div style={styles.header}>
            <div>
              <h1 style={styles.headerTitle}>Crop Guide</h1>
              <p style={styles.headerSubtitle}>Information about 100+ crops</p>
            </div>
            <div>
              <button onClick={() => setShowAddCropModal(true)} style={styles.primaryButton}>
                <Plus size={18} />
                Add a Crop
              </button>
            </div>
          </div>
        )}
      </div>

      {currentTab === 'calendar' && (
        <>
          <ActivityCalendar
            activities={activities}
            farmers={farmers}
            onActivityClick={setSelectedActivity}
          />

          <AddActivityModal
            isOpen={showActivityModal}
            onClose={() => setShowActivityModal(false)}
            onSave={handleAddActivity}
            farmers={farmers}
          />

          {showActivityDistributionModal && (
            <div 
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
              }}
              onClick={() => setShowActivityDistributionModal(false)}
            >
              <div 
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  width: '90%',
                  maxWidth: '500px',
                  maxHeight: '80vh',
                  overflow: 'auto',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#166534' }}>
                    Activity Distribution
                  </h2>
                  <button 
                    onClick={() => setShowActivityDistributionModal(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <X size={20} color="#64748b" />
                  </button>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#64748b' }}>
                    Total Activities: <strong style={{ color: '#166534' }}>{stats.totalActivities}</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {Object.entries(ACTIVITY_CATEGORIES).map(([key, category]) => {
                    const count = stats.activityBreakdown[key as keyof typeof stats.activityBreakdown] || 0;
                    const percentage = stats.totalActivities > 0 ? Math.round((count / stats.totalActivities) * 100) : 0;
                    const CategoryIcon = category.icon;
                    
                    return (
                      <div 
                        key={key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '12px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                        }}
                      >
                        <div style={{ 
                          padding: '8px', 
                          background: category.color, 
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <CategoryIcon size={18} color={category.darkColor} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#334155' }}>
                            {category.label}
                          </p>
                          <div style={{ 
                            height: '6px', 
                            background: '#e2e8f0', 
                            borderRadius: '3px',
                            marginTop: '6px',
                            overflow: 'hidden',
                          }}>
                            <div style={{ 
                              height: '100%', 
                              width: `${percentage}%`, 
                              background: category.darkColor,
                              borderRadius: '3px',
                              transition: 'width 0.3s ease',
                            }} />
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#166534' }}>
                            {count}
                          </p>
                          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                            {percentage}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Farmers List Modal */}
          {showFarmersModal && (
            <div style={styles.modal.overlay} onClick={() => setShowFarmersModal(false)}>
              <div style={styles.modal.content} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#166534' }}>Farmers List</h2>
                  <button onClick={() => setShowFarmersModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X size={24} color="#64748b" />
                  </button>
                </div>
                <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '14px' }}>Name</th>
                        <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '14px' }}>Location</th>
                        <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '14px' }}>Crop</th>
                        <th style={{ textAlign: 'right', padding: '12px', color: '#64748b', fontSize: '14px' }}>Area (Ha)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {farmers.map((farmer, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px', fontWeight: '500', color: '#1e293b' }}>{farmer.name}</td>
                          <td style={{ padding: '12px', color: '#64748b' }}>{farmer.location}</td>
                          <td style={{ padding: '12px', color: '#64748b' }}>{farmer.crop}</td>
                          <td style={{ padding: '12px', textAlign: 'right', color: '#10b981', fontWeight: '600' }}>{farmer.totalHa.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Monthly Activities Modal */}
          {showMonthlyActivitiesModal && (
            <div style={styles.modal.overlay} onClick={() => setShowMonthlyActivitiesModal(false)}>
              <div style={styles.modal.content} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#166534' }}>
                    Activities for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h2>
                  <button onClick={() => setShowMonthlyActivitiesModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X size={24} color="#64748b" />
                  </button>
                </div>
                <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                  {currentMonthActivities.length === 0 ? (
                    <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>No activities scheduled for this month.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {currentMonthActivities.map(activity => {
                        const category = ACTIVITY_CATEGORIES[activity.category];
                        const CategoryIcon = category.icon;
                        return (
                          <div key={activity.id} style={{ padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: category.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <CategoryIcon size={20} color={category.darkColor} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <h4 style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{category.label}</h4>
                              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{activity.farmerName}</p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '500', color: '#166534' }}>
                                {new Date(activity.startDate).toLocaleDateString()}
                              </p>
                              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>
                                to {new Date(activity.endDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <ActivityDetailsModal
            activity={selectedActivity}
            onClose={() => setSelectedActivity(null)}
            onDelete={handleDeleteActivity}
          />
        </>
      )}
      {currentTab === 'culture' && renderCultureView()}
    </div>
  );
}