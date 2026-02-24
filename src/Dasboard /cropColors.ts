// Crop color mapping for map visualization
// Each crop type has a distinct color for polygon display

export const CROP_COLORS: Record<string, string> = {
  // Cereals
  'Teff': '#F4D03F',        // Jaune doré
  'Wheat': '#E67E22',       // Orange blé
  'Corn': '#F39C12',        // Orange maïs
  'Barley': '#D4AC0D',      // Orge
  'Sorghum': '#A04000',     // Rouge sorgho
  'Millet': '#D4AC0D',       // Millet
  
  // Legumes
  'Beans': '#2ECC71',       // Vert haricots
  'Chickpeas': '#27AE60',   // Vert pois chiches
  'Lentils': '#1ABC9C',     // Turquoise lentille
  'Peas': '#2ECC71',        // Vert pois
  'Fava Beans': '#27AE60',  // Vert fèves
  'Soybean': '#16A085',     // Vert soja
  
  // Coffee
  'Coffee': '#2D5016',      // Vert foncé café
  'Coffee Arabica': '#2D5016',
  'Coffee Robusta': '#3D6B1F',
  
  // Vegetables
  'Onion': '#E74C3C',       // Rouge oignon
  'Tomato': '#E74C3C',      // Rouge tomate
  'Potato': '#8B4513',      // Marron pomme de terre
  'Cabbage': '#27AE60',     // Vert chou
  'Carrot': '#E67E22',      // Orange carotte
  'Pepper': '#E74C3C',     // Rouge piment
  'Garlic': '#F5F5DC',      // Beige ail
  'Lettuce': '#2ECC71',     // Vert laitue
  'Cucumber': '#2ECC71',    // Vert concombre
  'Spinach': '#228B22',     // Vert épinard
  'Eggplant': '#8B008B',     // Violet aubergine
  
  // Fruits
  'Banana': '#F1C40F',      // Jaune banane
  'Mango': '#E67E22',        // Orange mangue
  'Avocado': '#90EE90',     // Vert clair avocat
  'Orange': '#FFA500',      // Orange
  'Papaya': '#FFA500',      // Orange papaye
  'Lemon': '#F4D03F',       // Jaune citron
  'Lime': '#32CD32',        // Vert lime
  'Grape': '#8B4513',       // Marron raisin
  
  // Oilseeds
  'Sunflower': '#F1C40F',   // Jaune tournesol
  'Sesame': '#D4AC0D',      // Or sésame
  'Niger': '#F39C12',       // Orange niger
  
  // Root crops
  'Sweet Potato': '#FF6347', // Orange patate douce
  'Cassava': '#D2691E',     // Marron manioc
  'Beetroot': '#8B0000',    // Rouge betterave
  
  // Spices
  'Ginger': '#D2691E',      // Marron gingembre
  'Cardamom': '#228B22',    // Vert cardamome
  'Turmeric': '#FFA500',    // Orange curcuma
  'Coriander': '#228B22',   // Vert coriandre
  
  // Cash crops
  'Cotton': '#F5F5DC',      // Beige coton
  'Sugarcane': '#228B22',   // Vert canne à sucre
  'Tobacco': '#8B4513',    // Marron tabac
  
  // Fodder
  'Alfalfa': '#228B22',    // Vert luzerne
  
  // Default
  'Default': '#95A5A6',    // Gris défaut
  'Other': '#95A5A6',       // Gris
};

// Get color for a specific crop
export const getCropColor = (cropName: string): string => {
  // Try exact match first
  if (CROP_COLORS[cropName]) {
    return CROP_COLORS[cropName];
  }
  
  // Try case-insensitive match
  const lowerName = cropName.toLowerCase();
  for (const [key, value] of Object.entries(CROP_COLORS)) {
    if (key.toLowerCase() === lowerName) {
      return value;
    }
  }
  
  // Return default if no match
  return CROP_COLORS['Default'];
};

// Export color palette for legend
export const CROP_COLOR_PALETTE = [
  { color: '#2D5016', label: 'Coffee', category: 'coffee' },
  { color: '#F4D03F', label: 'Teff', category: 'cereals' },
  { color: '#F39C12', label: 'Maize', category: 'cereals' },
  { color: '#E67E22', label: 'Wheat/Barley', category: 'cereals' },
  { color: '#2ECC71', label: 'Beans/Legumes', category: 'pulses' },
  { color: '#E74C3C', label: 'Tomato/Onion', category: 'vegetables' },
  { color: '#8B4513', label: 'Potato', category: 'root_crops' },
  { color: '#F1C40F', label: 'Banana', category: 'fruits' },
  { color: '#FFA500', label: 'Mango/Orange', category: 'fruits' },
  { color: '#F1C40F', label: 'Sunflower', category: 'oilseeds' },
  { color: '#95A5A6', label: 'Other', category: 'other' },
];
