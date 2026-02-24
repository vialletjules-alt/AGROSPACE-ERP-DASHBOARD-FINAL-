// Types améliorés pour les fiches cultures complètes en éthiopien

export type CropFamily = 
  | 'cereals'        // እህሎች - Céréales
  | 'vegetables'     // አትክልቶች - Légumes
  | 'fruits'         // ፍራፍሮች - Fruits
  | 'coffee'         // ቡና - Café
  | 'pulses'         // አበባዎች - Légumineuses
  | 'oilseeds'       // ዘይታማዎች - Oléagineux
  | 'root_crops'     // ድርቆች - Racines/Tubercules
  | 'spices'         // ቅመማቅመማ - Épices
  | 'cash_crops'     // ንግድ እህሎች - Cultures de rente
  | 'fodder'         // መኖ - Fourrage;

export type SoilType = 
  | 'clay'           // ጠንካራ ሱል - Argile
  | 'loam'           // ሚስማይ - Limon
  | 'sandy'         // አሸዋማንታ - Sableux
  | 'volcanic'       // ነብስ ስትንቅን - Volcanique
  | 'alluvial'       // የወንዝ ስብስብ - Alluvial
  | 'sandy_loam'     // አሸዋሚስማይ;

export type WaterNeed = 'low' | 'medium' | 'high';
export type SunNeed = 'low' | 'medium' | 'high';
export type GrowthCycle = 'annual' | 'perennial' | 'biennial';

export interface Disease {
  nameAm: string;           // Nom en amharique
  nameEn: string;           // Nom en anglais
  symptoms: string;         // Symptômes
  treatment: string;        // Traitement
  prevention: string;       // Prévention
  severity: 'low' | 'medium' | 'high';
}

export interface Pest {
  nameAm: string;
  nameEn: string;
  description: string;
  damage: string;
  control: string;
  organicControl?: string;
}

export interface GrowthStage {
  stageAm: string;
  stageEn: string;
  durationDays: number;
  activities: string[];
  fertilizer?: string;
  irrigation?: string;
}

export interface HarvestInfo {
  timingAm: string;
  timingEn: string;
  indicators: string[];
  method: string;
  storage: string;
  yieldPerHa: number;
}

export interface MarketInfo {
  demandAm: string;
  demandEn: string;
  priceRange: string;
  mainMarkets: string[];
  exportPotential: boolean;
}

export interface ClimateRequirement {
  altitudeMin: number;
  altitudeMax: number;
  tempMin: number;
  tempMax: number;
  rainfallMin: number;
  rainfallMax: number;
  humidity: 'low' | 'medium' | 'high';
}

export interface CropGuide {
  id: string;
  // Informations de base
  nameAm: string;           // ስም በአማርኛ
  nameEn: string;           // Nom en anglais
  scientificName: string;   // Nom scientifique
  family: CropFamily;
  
  // Description
  descriptionAm: string;
  descriptionEn: string;
  
  // Climate & Soil
  climate: ClimateRequirement;
  soilType: SoilType[];
  phMin: number;
  phMax: number;
  
  // Water & Sun
  waterNeed: WaterNeed;
  sunNeed: SunNeed;
  
  // Growth
  growthCycle: GrowthCycle;
  daysToMaturity: number;
  plantingSeasonAm: string;
  plantingSeasonEn: string;
  harvestSeasonAm: string;
  harvestSeasonEn: string;
  
  // Stages
  growthStages: GrowthStage[];
  
  // Diseases & Pests
  commonDiseases: Disease[];
  commonPests: Pest[];
  
  // Harvest
  harvest: HarvestInfo;
  
  // Maintenance
  maintenanceTips: string[];
  fertilizerSchedule: string[];
  
  // Market
  market: MarketInfo;
  
  // Nutritional value (per 100g)
  nutritionalValue?: {
    calories: number;
    protein: number;
    carbs: number;
    fiber: number;
    vitamins: string[];
    minerals: string[];
  };
  
  // Uses
  usesAm: string[];
  usesEn: string[];
  
  // Ethiopia specific
  mainRegionsAm: string[];
  mainRegionsEn: string[];
  varietiesAm: string[];
  varietiesEn: string[];
  
  // Image emoji for display
  emoji: string;
}

export const CROP_FAMILIES: { id: CropFamily; nameAm: string; nameEn: string; emoji: string }[] = [
  { id: 'cereals', nameAm: 'እህሎች', nameEn: 'Cereals', emoji: '🌾' },
  { id: 'vegetables', nameAm: 'አትክልቶች', nameEn: 'Vegetables', emoji: '🥬' },
  { id: 'fruits', nameAm: 'ፍራፍሮች', nameEn: 'Fruits', emoji: '🍎' },
  { id: 'coffee', nameAm: 'ቡና', nameEn: 'Coffee', emoji: '☕' },
  { id: 'pulses', nameAm: 'አበባዎች', nameEn: 'Pulses', emoji: '🫘' },
  { id: 'oilseeds', nameAm: 'ዘይታማዎች', nameEn: 'Oilseeds', emoji: '🌻' },
  { id: 'root_crops', nameAm: 'ድርቆች', nameEn: 'Root Crops', emoji: '🥔' },
  { id: 'spices', nameAm: 'ቅመማቅመማ', nameEn: 'Spices', emoji: '🌶️' },
  { id: 'cash_crops', nameAm: 'ንግድ እህሎች', nameEn: 'Cash Crops', emoji: '💰' },
  { id: 'fodder', nameAm: 'መኖ', nameEn: 'Fodder', emoji: '🌿' },
];
