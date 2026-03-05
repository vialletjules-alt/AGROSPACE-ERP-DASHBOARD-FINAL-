// Logistics Types

export interface Driver {
  id: string;
  name: string;
  photoUrl: string;
  phone1: string;
  phone2: string;
  available: boolean;
  vehicleType: string;
  vehiclePlate: string;
  capacity: number;
  rating: number;
  experience: number;
  baseCity: string;
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  route: {
    origin: string;
    destination: string;
    distance: number;
    estimatedTime: number;
  };
  pricePerKm: number;
  reliabilityScore?: number;
  faydaNumber?: string;
  tripsCompleted?: number;
  licenseNumber?: string;
}

export interface MatchedDriver extends Driver {
  matchScore: number;
  matchReasons: string[];
  reliabilityScore?: number;
  faydaNumber?: string;
  tripsCompleted?: number;
}

export interface MatchedDriver {
  proposedPrice?: number;
}

export interface VehicleType {
  label: string;
  icon: string;
  capacity: number;
}

export const VEHICLE_LABELS: Record<string, VehicleType> = {
  'truck': { label: 'Truck', icon: '🚚', capacity: 20 },
  'van': { label: 'Van', icon: '🚐', capacity: 5 },
  'pickup': { label: 'Pickup', icon: '🛻', capacity: 3 },
  'trailer': { label: 'Trailer', icon: '🚛', capacity: 40 },
};

export const PRODUCT_TYPES = [
  'Coffee',
  'Sesame',
  'Teff',
  'Wheat',
  'Barley',
  'Sorghum',
  'Maize',
  'Pulses',
  'Spices',
  'Oilseeds',
  'Vegetables',
  'Fruits',
  'Other'
];
