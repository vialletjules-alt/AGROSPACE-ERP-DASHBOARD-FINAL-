// Map utility functions for GeofencingPage

// Detect network connection quality
export const detectConnection = async (): Promise<'4g' | '3g' | '2g' | 'offline'> => {
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  
  if (!connection) return '4g';
  
  const effectiveType = connection.effectiveType;
  if (effectiveType === '4g') return '4g';
  if (effectiveType === '3g') return '3g';
  if (effectiveType === '2g') return '2g';
  return 'offline';
};

// Preload map area data
export const preloadMapArea = async (bounds: [[number, number], [number, number]]) => {
  // Simulated preloading - in production would fetch tile data
  console.log('Preloading map area:', bounds);
  return true;
};

// Calculate distance between two points in meters
export const calculateDistance = (
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// Format coordinates for display
export const formatCoordinates = (lat: number, lng: number): string => {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(6)}°${latDir}, ${Math.abs(lng).toFixed(6)}°${lngDir}`;
};
