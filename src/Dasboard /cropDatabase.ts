// Comprehensive Ethiopian Crop Database with 50 cultures and HEX colors
// Based on the specification for "Add a Plot" flow

export interface CropInfo {
  name: string;
  color: string;
  category: 'cereal' | 'legume' | 'coffee' | 'vegetable' | 'fruit' | 'oilseed' | 'root' | 'spice' | 'cash' | 'fodder';
  defaultYield: number; // quintals per hectare
}

export const CROP_DATABASE: CropInfo[] = [
  // Cereals (10)
  { name: 'Teff (Magna)', color: '#F4D03F', category: 'cereal', defaultYield: 18 },
  { name: 'Teff (Red)', color: '#B8860B', category: 'cereal', defaultYield: 20 },
  { name: 'Wheat (Durum)', color: '#E67E22', category: 'cereal', defaultYield: 35 },
  { name: 'Wheat (Soft)', color: '#F5DEB3', category: 'cereal', defaultYield: 40 },
  { name: 'Corn (BH-540)', color: '#FFD700', category: 'cereal', defaultYield: 60 },
  { name: 'Corn (Kuleni)', color: '#FFC000', category: 'cereal', defaultYield: 55 },
  { name: 'Sorghum', color: '#CD853F', category: 'cereal', defaultYield: 30 },
  { name: 'Barley', color: '#D4AC0D', category: 'cereal', defaultYield: 25 },
  { name: 'Finger Millet', color: '#DAA520', category: 'cereal', defaultYield: 22 },
  { name: 'Oats', color: '#DEB887', category: 'cereal', defaultYield: 28 },

  // Legumes (10)
  { name: 'Beans', color: '#90EE90', category: 'legume', defaultYield: 20 },
  { name: 'Chickpeas', color: '#F4A460', category: 'legume', defaultYield: 15 },
  { name: 'Lentils', color: '#BDB76B', category: 'legume', defaultYield: 18 },
  { name: 'Faba Beans', color: '#27AE60', category: 'legume', defaultYield: 25 },
  { name: 'Field Peas', color: '#2ECC71', category: 'legume', defaultYield: 20 },
  { name: 'Haricot Beans (White)', color: '#98FB98', category: 'legume', defaultYield: 18 },
  { name: 'Haricot Beans (Red)', color: '#CD5C5C', category: 'legume', defaultYield: 18 },
  { name: 'Soybean', color: '#16A085', category: 'legume', defaultYield: 22 },
  { name: 'Grass Peas', color: '#6B8E23', category: 'legume', defaultYield: 15 },
  { name: 'Mung Bean', color: '#9ACD32', category: 'legume', defaultYield: 12 },

  // Coffee (2)
  { name: 'Coffee (Arabica)', color: '#8B4513', category: 'coffee', defaultYield: 12 },
  { name: 'Coffee (Robusta)', color: '#A0522D', category: 'coffee', defaultYield: 15 },

  // Vegetables (10)
  { name: 'Onion', color: '#E74C3C', category: 'vegetable', defaultYield: 150 },
  { name: 'Tomato', color: '#FF6347', category: 'vegetable', defaultYield: 200 },
  { name: 'Potato', color: '#8B4513', category: 'vegetable', defaultYield: 250 },
  { name: 'Cabbage', color: '#27AE60', category: 'vegetable', defaultYield: 180 },
  { name: 'Carrot', color: '#E67E22', category: 'vegetable', defaultYield: 160 },
  { name: 'Pepper', color: '#DC143C', category: 'vegetable', defaultYield: 15 },
  { name: 'Garlic', color: '#F5F5DC', category: 'vegetable', defaultYield: 80 },
  { name: 'Lettuce', color: '#2ECC71', category: 'vegetable', defaultYield: 120 },
  { name: 'Spinach', color: '#228B22', category: 'vegetable', defaultYield: 100 },
  { name: 'Swiss Chard', color: '#32CD32', category: 'vegetable', defaultYield: 90 },

  // Fruits (6)
  { name: 'Banana', color: '#F1C40F', category: 'fruit', defaultYield: 300 },
  { name: 'Mango', color: '#E67E22', category: 'fruit', defaultYield: 150 },
  { name: 'Avocado', color: '#90EE90', category: 'fruit', defaultYield: 120 },
  { name: 'Orange', color: '#FFA500', category: 'fruit', defaultYield: 180 },
  { name: 'Papaya', color: '#FFDAB9', category: 'fruit', defaultYield: 250 },
  { name: 'Enset', color: '#2E8B57', category: 'fruit', defaultYield: 100 },

  // Oilseeds (4)
  { name: 'Sesame (Humera)', color: '#F0E68C', category: 'oilseed', defaultYield: 8 },
  { name: 'Sesame (Wollega)', color: '#EEE8AA', category: 'oilseed', defaultYield: 7 },
  { name: 'Sunflower', color: '#F1C40F', category: 'oilseed', defaultYield: 18 },
  { name: 'Niger Seed', color: '#F39C12', category: 'oilseed', defaultYield: 6 },

  // Root Crops (3)
  { name: 'Sweet Potato', color: '#FF6347', category: 'root', defaultYield: 200 },
  { name: 'Cassava', color: '#D2691E', category: 'root', defaultYield: 250 },
  { name: 'Beetroot', color: '#8B0000', category: 'root', defaultYield: 180 },

  // Spices (3)
  { name: 'Ginger', color: '#D2691E', category: 'spice', defaultYield: 50 },
  { name: 'Cardamom', color: '#228B22', category: 'spice', defaultYield: 8 },
  { name: 'Turmeric', color: '#FFA500', category: 'spice', defaultYield: 25 },

  // Cash Crops (2)
  { name: 'Cotton', color: '#F5F5DC', category: 'cash', defaultYield: 15 },
  { name: 'Sugarcane', color: '#228B22', category: 'cash', defaultYield: 800 },
];

// EUDR Questionnaire questions based on spec section 5.2
export interface EUDRQuestion {
  id: number;
  question: string;
  category: 'history' | 'legal' | 'social' | 'environmental' | 'traceability';
}

export const EUDR_QUESTIONS: EUDRQuestion[] = [
  { id: 1, question: 'Did this plot exist before 31/12/2020?', category: 'history' },
  { id: 2, question: 'Is there any deforestation since 2020?', category: 'environmental' },
  { id: 3, question: 'Is the crop compliant with local laws?', category: 'legal' },
  { id: 4, question: 'Are land rights documented?', category: 'legal' },
  { id: 5, question: 'Is there any risk of social conflict?', category: 'social' },
  { id: 6, question: 'Does production respect human rights?', category: 'social' },
  { id: 7, question: 'Are authorized inputs only used?', category: 'environmental' },
  { id: 8, question: 'Is traceability ensured to export?', category: 'traceability' },
  { id: 9, question: 'Have soil analyses been conducted?', category: 'environmental' },
  { id: 10, question: 'Has farmer received EUDR training?', category: 'traceability' },
];

// Health questionnaire questions based on spec section 5.1
export interface HealthQuestion {
  id: number;
  question: string;
  category: 'disease' | 'pests' | 'soil' | 'irrigation' | 'growth' | 'general';
}

export const HEALTH_QUESTIONS: HealthQuestion[] = [
  { id: 1, question: 'Are there signs of disease in the crop?', category: 'disease' },
  { id: 2, question: 'Is there presence of pests?', category: 'pests' },
  { id: 3, question: 'Does the soil show signs of erosion?', category: 'soil' },
  { id: 4, question: 'Is the irrigation functional?', category: 'irrigation' },
  { id: 5, question: 'Do the plants have normal height for their age?', category: 'growth' },
  { id: 6, question: 'Is the foliage color uniform?', category: 'growth' },
  { id: 7, question: 'Are there drought areas in the plot?', category: 'soil' },
  { id: 8, question: 'Have inputs been applied recently?', category: 'irrigation' },
  { id: 9, question: 'Is the planting density correct?', category: 'growth' },
  { id: 10, question: 'What is the general condition?', category: 'general' },
];

// Helper function to get crop by name
export const getCropByName = (name: string): CropInfo | undefined => {
  return CROP_DATABASE.find(crop => crop.name === name);
};

// Helper function to get color for a crop
export const getCropColorByName = (name: string): string => {
  const crop = getCropByName(name);
  return crop?.color || '#95A5A6';
};

// Helper function to get crops by category
export const getCropsByCategory = (category: CropInfo['category']): CropInfo[] => {
  return CROP_DATABASE.filter(crop => crop.category === category);
};
