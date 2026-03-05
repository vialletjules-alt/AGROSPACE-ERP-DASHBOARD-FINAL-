import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, Phone, Search, Star, Map, Navigation,
  Package, X, Check, ChevronRight, PhoneCall,
  Car, MapPinned, AlertCircle, WifiOff, Clock,
  Download, FileText, Printer, Share2, Bookmark,
  Filter, SlidersHorizontal, History, TrendingUp,
  RefreshCw, Loader2, Bell, UserCheck, Calendar,
  Coffee, Moon, Sun, Globe, DollarSign, Shield,
  Camera, Image, Award, TrendingUp as TrendingUpIcon,
  Users, Truck as TruckIcon, Wifi, Battery,
  Navigation as NavigationIcon, Compass, Heart,
  Info, CheckCircle, AlertTriangle, Layers
} from 'lucide-react';
import { Driver, MatchedDriver, VEHICLE_LABELS, PRODUCT_TYPES } from './logistics/types.ts';
import { SAMPLE_DRIVERS } from './logistics/data.ts';

// Types pour les notifications
type NotificationType = {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
};

// Types pour les favoris
type FavoriteDriver = {
  driverId: string;
  addedAt: Date;
  notes?: string;
};

// Types pour l'historique
type SearchHistory = {
  id: string;
  query: typeof initialQuery;
  timestamp: Date;
  resultsCount: number;
};

// État initial du formulaire
const initialQuery = {
  id: '',
  productType: '',
  sponsorName: '',
  origin: '',
  destination: '',
  volume: 0,
  urgency: 'normal' as 'normal' | 'urgent' | 'emergency',
  createdAt: new Date(),
};

const styles = {
  container: {
    minHeight: '100vh',
    background: '#ffffff',
    position: 'relative' as const,
    overflow: 'hidden' as const,
  },
  mapBackground: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  mapIframe: {
    width: '100%',
    height: '100%',
    border: 'none',
    filter: 'brightness(0.9) contrast(1.1)',
  },
  contentOverlay: {
    position: 'relative' as const,
    zIndex: 10,
    minHeight: '100vh',
    padding: '0 24px',
  },
  floatingHeader: {
    position: 'sticky' as const,
    top: '0px',
    zIndex: 100,
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '20px',
    padding: '16px 24px',
    marginBottom: '60px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  headerIcon: {
    background: 'rgba(5, 150, 105, 0.8)',
    backdropFilter: 'blur(4px)',
    padding: '12px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#064e3b',
  },
  headerSubtitle: {
    margin: '2px 0 0',
    color: '#475569',
    fontSize: '13px',
  },
  realTimeInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(4px)',
    padding: '8px 16px',
    borderRadius: '30px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },
  infoBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    background: 'rgba(5, 150, 105, 0.1)',
    borderRadius: '20px',
    fontSize: '12px',
    color: '#065f46',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '380px 1fr',
    gap: '20px',
    marginTop: '20px',
  },
  glassCard: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '24px',
    padding: '24px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  },
  mapCard: {
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '24px',
    overflow: 'hidden' as const,
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    height: 'calc(100vh - 180px)',
    minHeight: '600px',
    position: 'relative' as const,
  },
  mapHeader: {
    padding: '16px 20px',
    borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mapContainer: {
    width: '100%',
    height: 'calc(100% - 60px)',
    position: 'relative' as const,
  },
  mapLegend: {
    position: 'absolute' as const,
    bottom: '20px',
    left: '20px',
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '16px',
    padding: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    zIndex: 20,
  },
  statsOverlay: {
    position: 'absolute' as const,
    top: '20px',
    right: '20px',
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '16px',
    padding: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    zIndex: 20,
    minWidth: '200px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(4px)',
    border: '1px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s ease' as const,
    ':focus': {
      borderColor: '#059669',
      boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.1)',
    },
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(4px)',
    border: '1px solid rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
    fontSize: '14px',
    outline: 'none',
    cursor: 'pointer',
  },
  primaryButton: {
    background: 'rgba(5, 150, 105, 0.9)',
    backdropFilter: 'blur(4px)',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.2s ease' as const,
    boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
    width: '100%' as const,
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },
  secondaryButton: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(4px)',
    color: '#059669',
    border: '1px solid rgba(5, 150, 105, 0.3)',
    padding: '10px 20px',
    borderRadius: '12px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease' as const,
  },
  driverCard: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '20px',
    padding: '20px',
    cursor: 'pointer',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s ease' as const,
  },
  trustBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    background: 'rgba(245, 158, 11, 0.1)',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '600',
    color: '#92400e',
  },
  photoGallery: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '4px',
    marginTop: '8px',
    borderRadius: '12px',
    overflow: 'hidden' as const,
  },
  galleryImage: {
    width: '100%',
    height: '60px',
    objectFit: 'cover' as const,
    background: '#e2e8f0',
  },
  notification: {
    position: 'fixed' as const,
    top: '90px',
    right: '24px',
    zIndex: 1000,
    maxWidth: '400px',
    width: '100%',
  },
  offlineBanner: {
    background: 'rgba(254, 243, 199, 0.7)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(251, 191, 36, 0.3)',
    color: '#92400e',
    padding: '12px 24px',
    borderRadius: '12px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  filterChip: {
    padding: '6px 12px',
    background: 'rgba(241, 245, 249, 0.7)',
    backdropFilter: 'blur(4px)',
    borderRadius: '20px',
    fontSize: '12px',
    color: '#0f172a',
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'all 0.2s ease' as const,
  },
  filterChipActive: {
    background: 'rgba(5, 150, 105, 0.8)',
    color: 'white',
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  favoriteButton: {
    padding: '8px',
    borderRadius: '10px',
    border: '1px solid rgba(0, 0, 0, 0.1)',
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(4px)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease' as const,
  },
  languageSelector: {
    padding: '8px 12px',
    borderRadius: '10px',
    border: '1px solid rgba(0, 0, 0, 0.1)',
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(4px)',
    fontSize: '13px',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(8px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  modalGlass: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '32px',
    maxWidth: '900px',
    width: '100%',
    maxHeight: '90vh',
    overflow: 'hidden' as const,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  loadingOverlay: {
    position: 'fixed' as const,
    inset: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

// Traductions
const translations = {
  fr: {
    title: "Gestion Logistique",
    subtitle: "Coordination du Transport & Jumelage de Conducteurs",
    totalDrivers: "Conducteurs Total",
    available: "Disponible",
    readyForJobs: "Prêt pour Missions",
    destinations: "Destinations",
    findTransport: "Trouver un Transport",
    productType: "TYPE DE PRODUIT",
    selectProduct: "Sélectionner un produit...",
    sponsorName: "NOM DU SPONSOR",
    origin: "ORIGINE",
    destination: "DESTINATION",
    volume: "VOLUME (TONNES)",
    urgency: "URGENCE",
    findDrivers: "Trouver des Conducteurs",
    ethiopiaNetwork: "Réseau de Transport Éthiopie",
    legend: "Légende",
    availableDriver: "Conducteur Disponible",
    busyDriver: "Conducteur Occupé",
    drivers: "Conducteurs",
    clearResults: "Effacer les Résultats",
    viewDetails: "Voir Détails",
    call: "Appeler",
    close: "Fermer",
    assignJob: "Assigner Mission",
    errors: {
      volumeNegative: "Le volume ne peut pas être négatif",
      sameCity: "L'origine et la destination doivent être différentes",
      required: "Veuillez remplir tous les champs obligatoires",
    },
    notifications: {
      assigned: "Mission assignée à",
      offline: "Vous êtes hors-ligne. Les données peuvent être obsolètes.",
      online: "Vous êtes de nouveau en ligne",
      error: "Erreur lors du chargement des conducteurs",
    },
    filters: {
      advanced: "Filtres Avancés",
      vehicleType: "Type de Véhicule",
      maxPrice: "Prix Maximum",
    },
    favorites: "Favoris",
    history: "Historique",
    export: "Exporter",
    compare: "Comparer",
    faydaNumber: "Numéro Fayda",
    license: "Permis de conduire",
    gallery: "Galerie du véhicule",
    reliability: "Indice de fiabilité",
    tripsCompleted: "Trajets effectués",
    memberSince: "Membre depuis",
    photos: "photos",
  },
  en: {
    title: "Logistics Management",
    subtitle: "Transport Coordination & Driver Matching",
    totalDrivers: "Total Drivers",
    available: "Available",
    readyForJobs: "Ready for Jobs",
    destinations: "Destinations",
    findTransport: "Find Transport",
    productType: "PRODUCT TYPE",
    selectProduct: "Select product...",
    sponsorName: "SPONSOR NAME",
    origin: "ORIGIN",
    destination: "DESTINATION",
    volume: "VOLUME (TONS)",
    urgency: "URGENCY",
    findDrivers: "Find Drivers",
    ethiopiaNetwork: "Ethiopia Transport Network",
    legend: "Legend",
    availableDriver: "Available Driver",
    busyDriver: "Busy Driver",
    drivers: "Drivers",
    clearResults: "Clear Results",
    viewDetails: "View Details",
    call: "Call",
    close: "Close",
    assignJob: "Assign Job",
    errors: {
      volumeNegative: "Volume cannot be negative",
      sameCity: "Origin and destination must be different",
      required: "Please fill all required fields",
    },
    notifications: {
      assigned: "Job assigned to",
      offline: "You are offline. Data may be outdated.",
      online: "You are back online",
      error: "Error loading drivers",
    },
    filters: {
      advanced: "Advanced Filters",
      vehicleType: "Vehicle Type",
      maxPrice: "Maximum Price",
    },
    favorites: "Favorites",
    history: "History",
    export: "Export",
    compare: "Compare",
    faydaNumber: "Fayda Number",
    license: "Driver's License",
    gallery: "Vehicle Gallery",
    reliability: "Reliability Score",
    tripsCompleted: "Trips Completed",
    memberSince: "Member Since",
    photos: "photos",
  },
  am: {
    title: "የሎጂስቲክስ አስተዳደር",
    subtitle: "የትራንስፖርት ማስተባበር እና አሽከርካሪ ማዛመድ",
    totalDrivers: "ጠቅላላ አሽከርካሪዎች",
    available: "ዝግጁ",
    readyForJobs: "ለስራ ዝግጁ",
    destinations: "መዳረሻዎች",
    findTransport: "ትራንስፖርት ፈልግ",
    productType: "የምርት አይነት",
    selectProduct: "ምርት ይምረጡ...",
    sponsorName: "የስፖንሰር ስም",
    origin: "መነሻ",
    destination: "መዳረሻ",
    volume: "መጠን (ቶን)",
    urgency: "አስቸኳይነት",
    findDrivers: "አሽከርካሪዎችን ፈልግ",
    ethiopiaNetwork: "የኢትዮጵያ ትራንስፖርት አውታር",
    legend: "መግለጫ",
    availableDriver: "ዝግጁ አሽከርካሪ",
    busyDriver: "ስራ ላይ ያለ አሽከርካሪ",
    drivers: "አሽከርካሪዎች",
    clearResults: "ውጤቶችን አጽዳ",
    viewDetails: "ዝርዝሮችን ተመልከት",
    call: "ደውል",
    close: "ዝጋ",
    assignJob: "ስራ መድብ",
    errors: {
      volumeNegative: "መጠኑ አሉታዊ ነው",
      sameCity: "መነሻው እና መዳረሻው ልዩ መሆን አለበት",
      required: "ሁሉንም አስፈላጊ መስኮች ይሙሉ",
    },
    notifications: {
      assigned: "ስራው ተመድቧል ለ",
      offline: "ከመስመር ውጪ ነዎት። መረጃዎች ወቅታዊ ላይሆን ይችላሉ።",
      online: "ተመልሰዋል",
      error: "አሽከርካሪዎችን በመጫን ላይ ስህተት ተፈጥሯል",
    },
    filters: {
      advanced: "የላቀ ማጣሪያዎች",
      vehicleType: "የተሽከርካሪ አይነት",
      maxPrice: "ከፍተኛ ዋጋ",
    },
    favorites: "ተወዳጅዎች",
    history: "ታሪክ",
    export: "ላክ",
    compare: "አነጻጽር",
    faydaNumber: "የፋይዳ ቁጥር",
    license: "የመንጃ ፍቃድ",
    gallery: "የተሽከርካሪ ማሳያ",
    reliability: "የታማኝነት ደረጃ",
    tripsCompleted: "የተጠናቀቁ ጉዞዎች",
    memberSince: "አባል የነበረበት ጊዜ",
    photos: "ፎቶዎች",
  },
};

// Composant de notification
const Notification: React.FC<{
  notification: NotificationType;
  onClose: (id: string) => void;
}> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(notification.id);
    }, notification.duration || 5000);

    return () => clearTimeout(timer);
  }, [notification, onClose]);

  const getBackgroundColor = () => {
    switch (notification.type) {
      case 'success': return 'rgba(220, 252, 231, 0.9)';
      case 'error': return 'rgba(254, 226, 226, 0.9)';
      case 'warning': return 'rgba(254, 243, 199, 0.9)';
      default: return 'rgba(224, 242, 254, 0.9)';
    }
  };

  const getBorderColor = () => {
    switch (notification.type) {
      case 'success': return 'rgba(187, 247, 208, 0.5)';
      case 'error': return 'rgba(254, 202, 202, 0.5)';
      case 'warning': return 'rgba(253, 230, 138, 0.5)';
      default: return 'rgba(186, 230, 253, 0.5)';
    }
  };

  const getTextColor = () => {
    switch (notification.type) {
      case 'success': return '#166534';
      case 'error': return '#991b1b';
      case 'warning': return '#92400e';
      default: return '#075985';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      style={{
        background: getBackgroundColor(),
        backdropFilter: 'blur(8px)',
        border: `1px solid ${getBorderColor()}`,
        borderRadius: '16px',
        padding: '16px',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {notification.type === 'success' && <Check size={20} color={getTextColor()} />}
        {notification.type === 'error' && <AlertCircle size={20} color={getTextColor()} />}
        {notification.type === 'warning' && <AlertTriangle size={20} color={getTextColor()} />}
        {notification.type === 'info' && <Info size={20} color={getTextColor()} />}
        <p style={{ margin: 0, color: getTextColor(), fontSize: '14px', fontWeight: '500' }}>
          {notification.message}
        </p>
      </div>
      <button
        onClick={() => onClose(notification.id)}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '4px',
        }}
      >
        <X size={16} color={getTextColor()} />
      </button>
    </motion.div>
  );
};

// Status Badge Component
const StatusBadge: React.FC<{ available: boolean }> = ({ available }) => (
  <span style={{
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '600',
    background: available ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
    backdropFilter: 'blur(4px)',
    color: available ? '#166534' : '#991b1b',
    border: `1px solid ${available ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
  }}>
    {available ? 'Available' : 'Busy'}
  </span>
);

// Rating Stars Component
const RatingStars: React.FC<{ rating: number }> = ({ rating }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={14}
        fill={star <= rating ? '#fbbf24' : 'none'}
        style={{ color: star <= rating ? '#fbbf24' : '#cbd5e1' }}
      />
    ))}
    <span style={{ marginLeft: '4px', fontSize: '12px', color: '#64748b', fontWeight: '600' }}>{rating.toFixed(1)}</span>
  </div>
);

// Trust Badge Component
const TrustBadge: React.FC<{ score: number }> = ({ score }) => (
  <div style={styles.trustBadge}>
    <Shield size={12} color="#92400e" />
    <span>Reliability {score}%</span>
  </div>
);

// Map Marker Component with fixed positions based on cities
const MapMarkers: React.FC<{ 
  drivers: Driver[]; 
  onDriverClick?: (driver: Driver) => void;
  favoriteDrivers?: string[];
}> = ({ drivers, onDriverClick, favoriteDrivers = [] }) => {
  // Coordonnées fixes des principales villes d'Éthiopie
  const cityCoordinates: Record<string, { lat: number; lon: number }> = {
    'Addis Ababa': { lat: 9.03, lon: 38.74 },
    'Adama': { lat: 8.54, lon: 39.27 },
    'Dire Dawa': { lat: 9.60, lon: 41.87 },
    'Mekelle': { lat: 13.50, lon: 39.47 },
    'Gondar': { lat: 12.60, lon: 37.47 },
    'Bahir Dar': { lat: 11.60, lon: 37.38 },
    'Hawassa': { lat: 7.05, lon: 38.47 },
    'Jimma': { lat: 7.67, lon: 36.83 },
    'Jijiga': { lat: 9.35, lon: 42.80 },
    'Shashamane': { lat: 7.20, lon: 38.60 },
    'Dessie': { lat: 11.13, lon: 39.63 },
    'Arba Minch': { lat: 6.03, lon: 37.55 },
    'Harar': { lat: 9.31, lon: 42.13 },
    'Bishoftu': { lat: 8.73, lon: 38.98 },
    'Wolaita Sodo': { lat: 6.86, lon: 37.76 },
    'Hosaena': { lat: 7.55, lon: 37.85 },
    'Nekemte': { lat: 9.08, lon: 36.55 },
    'Asosa': { lat: 10.07, lon: 34.53 },
    'Gambela': { lat: 8.25, lon: 34.58 },
    'Semera': { lat: 11.79, lon: 41.01 },
  };

  const getPosition = (driver: Driver) => {
    let lat = driver.currentLocation?.latitude;
    let lon = driver.currentLocation?.longitude;

    if (!lat || !lon) {
      const cityCoords = cityCoordinates[driver.baseCity];
      if (cityCoords) {
        lat = cityCoords.lat;
        lon = cityCoords.lon;
      }
    }

    if (!lat || !lon) return null;

    // Ethiopia bounds matching the iframe bbox: 32.0, 3.0, 48.0, 15.0
    const minLon = 32.0, maxLon = 48.0;
    const minLat = 3.0, maxLat = 15.0;
    
    // Mercator projection correction for Y axis to match OpenStreetMap
    const latRad = (l: number) => (l * Math.PI) / 180;
    const mercatorY = (l: number) => Math.log(Math.tan(Math.PI / 4 + latRad(l) / 2));
    
    const yMin = mercatorY(minLat);
    const yMax = mercatorY(maxLat);
    const yVal = mercatorY(lat);
    
    const top = ((yMax - yVal) / (yMax - yMin)) * 100;
    const left = ((lon - minLon) / (maxLon - minLon)) * 100;
    
    return { top: `${top}%`, left: `${left}%` };
  };
  
  return (
    <>
      {drivers.slice(0, 25).map((driver, idx) => {
        const position = getPosition(driver);
        if (!position) return null;

        return (
        <motion.div
          key={driver.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: idx * 0.02 }}
          style={{
            position: 'absolute',
            top: position.top,
            left: position.left,
            transform: 'translate(-50%, -50%)',
            zIndex: 10,
            cursor: 'pointer',
          }}
          onClick={() => onDriverClick && onDriverClick(driver)}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        >
          <div style={{
            width: driver.available ? '36px' : '32px',
            height: driver.available ? '36px' : '32px',
            borderRadius: '50%',
            background: driver.available 
              ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)' 
              : 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
            border: favoriteDrivers.includes(driver.id) 
              ? '3px solid #fbbf24' 
              : '3px solid rgba(255,255,255,0.9)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            transition: 'all 0.2s ease',
          }}>
            <Truck size={driver.available ? 18 : 16} color="white" />
            {favoriteDrivers.includes(driver.id) && (
              <div style={{
                position: 'absolute',
                top: '-6px',
                right: '-6px',
                background: '#fbbf24',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid white',
              }}>
                <Star size={10} color="white" fill="white" />
              </div>
            )}
          </div>
          
          {/* Tooltip au survol */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: '8px',
              background: 'rgba(15, 23, 42, 0.9)',
              backdropFilter: 'blur(8px)',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '11px',
              fontWeight: '500',
              whiteSpace: 'nowrap' as const,
              border: '1px solid rgba(255,255,255,0.1)',
              pointerEvents: 'none' as const,
            }}
          >
            {driver.name} - {driver.baseCity}
          </motion.div>
        </motion.div>
      )})}
    </>
  );
};

// Composant de comparaison
const ComparisonModal: React.FC<{
  drivers: Driver[];
  onClose: () => void;
  onSelect: (driver: Driver) => void;
}> = ({ drivers, onClose, onSelect }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    style={styles.modalOverlay}
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
      style={styles.modalGlass}
      onClick={e => e.stopPropagation()}
    >
      <div style={{ padding: '24px', borderBottom: '1px solid rgba(0, 0, 0, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
          Compare drivers ({drivers.length})
        </h3>
        <button onClick={onClose} style={{ padding: '8px', background: 'rgba(241, 245, 249, 0.5)', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
          <X size={18} color="#64748b" />
        </button>
      </div>
      
      <div style={{ padding: '24px', overflowY: 'auto', maxHeight: 'calc(90vh - 140px)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '12px', background: 'rgba(248, 250, 252, 0.5)', borderBottom: '2px solid rgba(226, 232, 240, 0.5)' }}>Criteria</th>
              {drivers.map(driver => (
                <th key={driver.id} style={{ textAlign: 'center', padding: '12px', background: 'rgba(248, 250, 252, 0.5)', borderBottom: '2px solid rgba(226, 232, 240, 0.5)' }}>
                  <img src={driver.photoUrl} alt={driver.name} style={{ width: '48px', height: '48px', borderRadius: '50%', marginBottom: '8px', border: '2px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                  <div style={{ fontSize: '12px', fontWeight: '600' }}>{driver.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Availability</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  {driver.available ? <Check color="#059669" size={20} /> : <X color="#dc2626" size={20} />}
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Rating</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  <RatingStars rating={driver.rating} />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Reliability</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  <TrustBadge score={driver.reliabilityScore || 95} />
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Vehicle</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  {VEHICLE_LABELS[driver.vehicleType].label}
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Capacity</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  {driver.capacity} t
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)', fontWeight: '600' }}>Price/km</td>
              {drivers.map(driver => (
                <td key={driver.id} style={{ textAlign: 'center', padding: '12px', borderBottom: '1px solid rgba(226, 232, 240, 0.5)' }}>
                  {driver.pricePerKm} ETB
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      
      <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(0, 0, 0, 0.1)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button onClick={onClose} style={{ padding: '10px 20px', background: 'rgba(255, 255, 255, 0.5)', backdropFilter: 'blur(4px)', border: '1px solid rgba(0, 0, 0, 0.1)', borderRadius: '10px', cursor: 'pointer' }}>
          Close
        </button>
        <button onClick={() => window.print()} style={{ padding: '10px 20px', background: '#059669', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Printer size={16} />
          Print
        </button>
      </div>
    </motion.div>
  </motion.div>
);

// Composant d'export PDF
const exportToPDF = (drivers: Driver[], query: typeof initialQuery) => {
  const content = `
    TRANSPORT SEARCH REPORT
    Date: ${new Date().toLocaleString()}
    
    Search Criteria:
    - Origin: ${query.origin || 'Not specified'}
    - Destination: ${query.destination || 'Not specified'}
    - Volume: ${query.volume || 0} tons
    - Urgency: ${query.urgency}
    
    Drivers Found: ${drivers.length}
    
    ${drivers.map((d, i) => `
    ${i + 1}. ${d.name}
       - Availability: ${d.available ? 'Yes' : 'No'}
       - Rating: ${d.rating}/5
       - Reliability: ${d.reliabilityScore || 95}%
       - Vehicle: ${VEHICLE_LABELS[d.vehicleType].label}
       - Capacity: ${d.capacity} tons
       - Price/km: ${d.pricePerKm} ETB
       - Route: ${d.route.origin} → ${d.route.destination}
       - Fayda Number: ${d.faydaNumber || 'N/A'}
    `).join('\n')}
  `;
  
  // Créer un blob et télécharger
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `logistics-report-${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

// Main Logistics Component
const LogisticsManagement: React.FC = () => {
  const [query, setQuery] = useState(initialQuery);
  const [matchedDrivers, setMatchedDrivers] = useState<MatchedDriver[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showDriverCards, setShowDriverCards] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [advancedFilters, setAdvancedFilters] = useState(false);
  const [favoriteDrivers, setFavoriteDrivers] = useState<FavoriteDriver[]>([]);
  const [favoriteOrigins, setFavoriteOrigins] = useState<string[]>([]);
  const [favoriteDestinations, setFavoriteDestinations] = useState<string[]>([]);
  const [showDestinationsModal, setShowDestinationsModal] = useState(false);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [language, setLanguage] = useState<'fr' | 'en' | 'am'>('en');
  const [darkMode, setDarkMode] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<Driver[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showAvailableDriversModal, setShowAvailableDriversModal] = useState(false);
  const [driverFilter, setDriverFilter] = useState<'all' | 'available' | 'busy'>('all');
  const [filters, setFilters] = useState({
    vehicleType: '',
    maxPrice: 1000,
  });

  const t = translations[language];

  // Données des conducteurs avec photos réalistes et statuts ajustés
  const DRIVERS_DATA = useMemo(() => {
    const photos = [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face',
    ];
    
    let drivers = [...SAMPLE_DRIVERS];
    // Ensure we have at least 10 drivers
    while(drivers.length < 10) {
        drivers.push({...drivers[drivers.length % SAMPLE_DRIVERS.length], id: `d-${drivers.length}`});
    }
    
    return drivers.slice(0, 10).map((driver, index) => ({
      ...driver,
      photoUrl: photos[index % photos.length],
    }));
  }, []);

  // Gestionnaire de notifications
  const addNotification = (notification: Omit<NotificationType, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { ...notification, id }]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Gestionnaire de favoris
  const toggleFavorite = (driver: Driver) => {
    setFavoriteDrivers(prev => {
      const exists = prev.some(f => f.driverId === driver.id);
      if (exists) {
        return prev.filter(f => f.driverId !== driver.id);
      } else {
        return [...prev, { driverId: driver.id, addedAt: new Date() }];
      }
    });
    
    addNotification({
      type: 'success',
      message: favoriteDrivers.some(f => f.driverId === driver.id) 
        ? `${driver.name} removed from favorites` 
        : `${driver.name} added to favorites`,
    });
  };

  // Gestionnaire de favoris pour destinations
  const toggleDestinationFavorite = (destination: string) => {
    setFavoriteDestinations(prev => {
      if (prev.includes(destination)) {
        return prev.filter(d => d !== destination);
      } else {
        return [...prev, destination];
      }
    });
    
    addNotification({
      type: 'success',
      message: favoriteDestinations.includes(destination) 
        ? `${destination} removed from favorites` 
        : `${destination} added to favorites`,
    });
  };

  // Gestionnaire de sélection pour comparaison
  const toggleComparison = (driver: Driver) => {
    setSelectedForComparison(prev => {
      if (prev.some(d => d.id === driver.id)) {
        return prev.filter(d => d.id !== driver.id);
      } else {
        if (prev.length >= 4) {
          addNotification({
            type: 'warning',
            message: 'You can only compare up to 4 drivers',
          });
          return prev;
        }
        return [...prev, driver];
      }
    });
  };

  // Vérification de la connexion
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      addNotification({
        type: 'success',
        message: t.notifications.online,
      });
    };
    
    const handleOffline = () => {
      setIsOffline(true);
      addNotification({
        type: 'warning',
        message: t.notifications.offline,
      });
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [t.notifications.online, t.notifications.offline]);

  // Charger les favoris depuis localStorage
  useEffect(() => {
    const saved = localStorage.getItem('favoriteDrivers');
    if (saved) {
      setFavoriteDrivers(JSON.parse(saved));
    }
  }, []);

  // Sauvegarder les favoris dans localStorage
  useEffect(() => {
    localStorage.setItem('favoriteDrivers', JSON.stringify(favoriteDrivers));
  }, [favoriteDrivers]);

  // Valider le formulaire
  const validateQuery = () => {
    const errors: string[] = [];
    
    if (query.volume < 0) {
      errors.push(t.errors.volumeNegative);
    }
    
    if (query.origin && query.destination && query.origin === query.destination) {
      errors.push(t.errors.sameCity);
    }
    
    return errors;
  };

  // Fonction de recherche asynchrone
  const findDrivers = async () => {
    const errors = validateQuery();
    if (errors.length > 0) {
      errors.forEach(error => {
        addNotification({
          type: 'error',
          message: error,
        });
      });
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      let results = [...DRIVERS_DATA];

      // Filtres avancés
      if (filters.vehicleType) {
        results = results.filter(d => d.vehicleType === filters.vehicleType);
      }
      
      if (filters.maxPrice < 1000) {
        results = results.filter(d => d.pricePerKm <= filters.maxPrice);
      }

      // Filter by origin if specified
      if (query.origin) {
        const originLower = query.origin.toLowerCase();
        results = results.filter(d => 
          d.route.origin.toLowerCase().includes(originLower) ||
          d.baseCity.toLowerCase().includes(originLower)
        );
      }

      // Filter by destination if specified
      if (query.destination) {
        const destLower = query.destination.toLowerCase();
        results = results.filter(d => 
          d.route.destination.toLowerCase().includes(destLower) ||
          d.baseCity.toLowerCase().includes(destLower)
        );
      }

      if (query.volume > 0) {
        results = results.filter(d => d.capacity >= query.volume);
      }

      const matched: MatchedDriver[] = results.map(driver => {
        let matchScore = 100;
        const matchReasons: string[] = [];
        
        // Calcul du score de matching
        if (query.volume > 0) {
          if (driver.capacity < query.volume) {
            matchScore -= 50;
            matchReasons.push('Insufficient capacity');
          } else if (driver.capacity < query.volume * 1.5) {
            matchScore -= 20;
            matchReasons.push('Limited capacity');
          }
        }
        
        matchScore += (driver.rating - 4) * 15;
        
        if (driver.available) {
          matchScore += 20;
          matchReasons.push('Available immediately');
        }
        
        // Bonus pour les favoris
        if (favoriteDrivers.some(f => f.driverId === driver.id)) {
          matchScore += 10;
          matchReasons.push('Favorite driver');
        }

        // Bonus pour la fiabilité
        if (driver.reliabilityScore && driver.reliabilityScore > 90) {
          matchScore += 5;
          matchReasons.push('High reliability');
        }

        // Calcul du prix avec multiplicateurs
        const basePrice = driver.route.distance * driver.pricePerKm;
        const volumeMultiplier = query.volume > 0 ? Math.ceil(query.volume / 5) * 0.1 : 1;
        const urgencyMultiplier = query.urgency === 'urgent' ? 1.2 : 
                                  query.urgency === 'emergency' ? 1.5 : 1;
        
        const proposedPrice = basePrice * (1 + volumeMultiplier) * urgencyMultiplier;

        return {
          ...driver,
          matchScore: Math.min(100, Math.max(0, matchScore)),
          matchReasons,
          proposedPrice,
          priceInUSD: proposedPrice / 55, // Taux approximatif USD/ETB
        };
      }).sort((a, b) => b.matchScore - a.matchScore);

      setMatchedDrivers(matched);
      setShowResults(true);
      setShowDriverCards(true);
      
      // Sauvegarder dans l'historique
      const historyEntry: SearchHistory = {
        id: Math.random().toString(36).substr(2, 9),
        query: { ...query },
        timestamp: new Date(),
        resultsCount: matched.length,
      };
      
      setSearchHistory(prev => {
        const updated = [historyEntry, ...prev].slice(0, 10);
        localStorage.setItem('searchHistory', JSON.stringify(updated));
        return updated;
      });
      
      if (matched.length === 0) {
        addNotification({
          type: 'info',
          message: 'No drivers found with these criteria',
        });
      } else {
        addNotification({
          type: 'success',
          message: `${matched.length} drivers found`,
        });
      }
    } catch (err) {
      setError(t.notifications.error);
      addNotification({
        type: 'error',
        message: t.notifications.error,
      });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    findDrivers();
  };

  const handleDriverSelect = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowModal(true);
    
    // Tracker l'événement
    console.log(`[Analytics] Driver viewed: ${driver.id}`);
  };

  const handleAssignJob = (driver: Driver) => {
    addNotification({
      type: 'success',
      message: `${t.notifications.assigned} ${driver.name} - ${driver.vehiclePlate}`,
    });
    setShowModal(false);
  };

  const clearResults = () => {
    setShowDriverCards(false);
    setMatchedDrivers([]);
  };

  const allDestinations = useMemo(() => {
    const destinations = new Set<string>();
    DRIVERS_DATA.forEach(d => {
      destinations.add(d.route.destination);
      destinations.add(d.route.origin);
      destinations.add(d.baseCity);
    });
    return Array.from(destinations).sort();
  }, [DRIVERS_DATA]);

  const availableDrivers = DRIVERS_DATA.filter(d => d.available);
  const totalDrivers = DRIVERS_DATA.length;

  // Filtrer les favoris
  const favoriteDriverObjects = useMemo(() => {
    return DRIVERS_DATA.filter(d => 
      favoriteDrivers.some(f => f.driverId === d.id)
    );
  }, [favoriteDrivers, DRIVERS_DATA]);

  // Données enrichies pour les photos (Unsplash)
  const getVehiclePhotos = (driver: Driver) => {
    const vehicleImages: Record<string, string[]> = {
      'truck': [
        'https://images.unsplash.com/photo-1586191582356-9b0e6b9b4a9b?w=200',
        'https://images.unsplash.com/photo-1601584115192-04c4c5a9a5b0?w=200',
        'https://images.unsplash.com/photo-1586191582356-9b0e6b9b4a9b?w=200'
      ],
      'pickup': [
        'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=200',
        'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=200',
        'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=200'
      ],
      'minibus': [
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200',
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200',
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200'
      ],
      'bus': [
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200',
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200',
        'https://images.unsplash.com/photo-1592245920295-ba0a8d7a6b8d?w=200'
      ],
    };
    return vehicleImages[driver.vehicleType] || vehicleImages['truck'];
  };

  return (
    <div style={styles.container}>
      {/* Notifications */}
      <div style={styles.notification}>
        <AnimatePresence>
          {notifications.map(notification => (
            <Notification
              key={notification.id}
              notification={notification}
              onClose={removeNotification}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Bannière hors-ligne */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={styles.offlineBanner}
          >
            <WifiOff size={20} />
            <span style={{ fontSize: '14px', fontWeight: '500' }}>{t.notifications.offline}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contenu overlay avec glassmorphism */}
      <div style={styles.contentOverlay}>
        {/* Header flottant avec infos en temps réel */}
        <header style={styles.floatingHeader}>
          <div style={styles.headerContent}>
            <div style={styles.headerLeft}>
              <div style={styles.headerIcon}>
                <Truck size={24} color="white" />
              </div>
              <div>
                <h1 style={styles.headerTitle}>{t.title}</h1>
                <p style={styles.headerSubtitle}>{t.subtitle}</p>
              </div>
            </div>

          </div>
        </header>

        {/* Statistiques rapides */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
          <motion.div 
            whileHover={{ scale: 1.02 }} 
            style={{ ...styles.glassCard, padding: '16px', cursor: 'pointer' }}
            onClick={() => { setDriverFilter('all'); setShowAvailableDriversModal(true); }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(5, 150, 105, 0.1)', padding: '10px', borderRadius: '12px' }}>
                <Truck size={20} color="#059669" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#064e3b' }}>{totalDrivers}</p>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>{t.totalDrivers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.02 }} 
            style={{ ...styles.glassCard, padding: '16px', cursor: 'pointer' }}
            onClick={() => { setDriverFilter('available'); setShowAvailableDriversModal(true); }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(5, 150, 105, 0.1)', padding: '10px', borderRadius: '12px' }}>
                <Check size={20} color="#059669" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#064e3b' }}>{availableDrivers.length}</p>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>{t.available}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.02 }} 
            style={{ ...styles.glassCard, padding: '16px', cursor: 'pointer' }}
            onClick={() => setShowDestinationsModal(true)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(5, 150, 105, 0.1)', padding: '10px', borderRadius: '12px' }}>
                <MapPinned size={20} color="#059669" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#064e3b' }}>{allDestinations.length}</p>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>{t.destinations}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 1.02 }} 
            style={{ ...styles.glassCard, padding: '16px', cursor: 'pointer' }}
            onClick={() => setShowDestinationsModal(true)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '10px', borderRadius: '12px' }}>
                <Star size={20} color="#ef4444" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#064e3b' }}>{favoriteDestinations.length}</p>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>Favorites</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Historique des recherches */}
        {searchHistory.length > 0 && (
          <div style={{ marginBottom: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <History size={16} color="#64748b" style={{ marginRight: '4px' }} />
            {searchHistory.slice(0, 3).map((history, idx) => (
              <button
                key={history.id}
                onClick={() => {
                  setQuery(history.query);
                  findDrivers();
                }}
                style={{
                  ...styles.filterChip,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Clock size={12} />
                {history.query.origin || '?'} → {history.query.destination || '?'}
              </button>
            ))}
          </div>
        )}

        <div style={styles.mainGrid}>
          {/* Colonne gauche - Formulaire de recherche */}
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              style={styles.glassCard}
            >
              <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Search size={18} style={{ color: '#059669' }} />
                {t.findTransport}
              </h3>

              <form onSubmit={handleQuerySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.productType}</label>
                  <select
                    value={query.productType}
                    onChange={(e) => setQuery({ ...query, productType: e.target.value })}
                    style={styles.select}
                  >
                    <option value="">{t.selectProduct}</option>
                    {PRODUCT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.sponsorName}</label>
                  <input
                    type="text"
                    value={query.sponsorName}
                    onChange={(e) => setQuery({ ...query, sponsorName: e.target.value })}
                    placeholder={t.sponsorName}
                    style={styles.input}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.origin}</label>
                  <input
                    type="text"
                    value={query.origin}
                    onChange={(e) => setQuery({ ...query, origin: e.target.value })}
                    placeholder={t.origin}
                    list="origins"
                    style={styles.input}
                  />
                  <datalist id="origins">
                    {allDestinations.map(dest => (
                      <option key={dest} value={dest} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.destination}</label>
                  <input
                    type="text"
                    value={query.destination}
                    onChange={(e) => setQuery({ ...query, destination: e.target.value })}
                    placeholder={t.destination}
                    list="destinations"
                    style={styles.input}
                  />
                  <datalist id="destinations">
                    {allDestinations.map(dest => (
                      <option key={dest} value={dest} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.volume}</label>
                  <input
                    type="number"
                    value={query.volume || ''}
                    onChange={(e) => setQuery({ ...query, volume: parseFloat(e.target.value) || 0 })}
                    placeholder={t.volume}
                    min="0"
                    step="0.5"
                    style={styles.input}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.urgency}</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(['normal', 'urgent', 'emergency'] as const).map(level => (
                      <motion.button
                        key={level}
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setQuery({ ...query, urgency: level })}
                        style={{
                          flex: 1,
                          padding: '10px',
                          border: query.urgency === level ? '1px solid #059669' : '1px solid rgba(0, 0, 0, 0.1)',
                          background: query.urgency === level ? 'rgba(5, 150, 105, 0.8)' : 'rgba(255, 255, 255, 0.5)',
                          backdropFilter: 'blur(4px)',
                          color: query.urgency === level ? 'white' : '#64748b',
                          borderRadius: '10px',
                          fontSize: '12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          textTransform: 'capitalize' as const,
                        }}
                      >
                        {level}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Filtres avancés */}
                <div>
                  <button
                    type="button"
                    onClick={() => setAdvancedFilters(!advancedFilters)}
                    style={{
                      ...styles.secondaryButton,
                      width: '100%',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <SlidersHorizontal size={16} />
                      {t.filters.advanced}
                    </span>
                    <ChevronRight size={16} style={{ transform: advancedFilters ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                  </button>
                </div>

                <AnimatePresence>
                  {advancedFilters && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '8px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>{t.filters.vehicleType}</label>
                          <select
                            value={filters.vehicleType}
                            onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
                            style={styles.select}
                          >
                            <option value="">All</option>
                            {Object.entries(VEHICLE_LABELS).map(([key, { label }]) => (
                              <option key={key} value={key}>{label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>
                            {t.filters.maxPrice} ({filters.maxPrice} ETB/km)
                          </label>
                          <input
                            type="range"
                            min="100"
                            max="1000"
                            step="50"
                            value={filters.maxPrice}
                            onChange={(e) => setFilters({ ...filters, maxPrice: parseInt(e.target.value) })}
                            style={{ width: '100%' }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isLoading}
                  style={styles.primaryButton}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      {t.findDrivers}
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>

            {/* Favoris */}
            {favoriteDriverObjects.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ ...styles.glassCard, marginTop: '20px' }}
              >
                <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bookmark size={16} style={{ color: '#059669' }} />
                  {t.favorites}
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {favoriteDriverObjects.slice(0, 3).map(driver => (
                    <div
                      key={driver.id}
                      onClick={() => handleDriverSelect(driver)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: '14px',
                        background: 'rgba(248, 250, 252, 0.5)',
                        backdropFilter: 'blur(4px)',
                        cursor: 'pointer',
                      }}
                    >
                      <img src={driver.photoUrl} alt={driver.name} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid white' }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>{driver.name}</p>
                        <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>{driver.baseCity}</p>
                      </div>
                      <Star size={14} color="#fbbf24" fill="#fbbf24" />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Colonne droite - Carte interactive */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={styles.mapCard}
            >
              <div style={styles.mapHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Map size={18} style={{ color: '#059669' }} />
                  <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{t.ethiopiaNetwork}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', background: 'rgba(34, 197, 94, 0.2)', color: '#166534', fontWeight: '600' }}>
                    {availableDrivers.length} {t.available}
                  </span>
                </div>
              </div>

              <div style={styles.mapContainer}>
                {/* OpenStreetMap iframe for Ethiopia - Standard layer */}
                <iframe
                  src="https://www.openstreetmap.org/export/embed.html?bbox=32.0%2C3.0%2C48.0%2C15.0&amp;layer=mapnik&amp;marker=9.0%2C40.5"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    pointerEvents: 'none', // Empêche l'interaction avec l'iframe pour garder les marqueurs fixes
                  }}
                  title="Ethiopia Map"
                />

                {/* Driver Markers Overlay - Positions fixes basées sur les villes */}
                <MapMarkers 
                  drivers={showResults && matchedDrivers.length > 0 ? matchedDrivers : DRIVERS_DATA} 
                  onDriverClick={(driver) => {
                    setSelectedDriver(driver);
                    setShowModal(true);
                  }}
                  favoriteDrivers={favoriteDrivers.map(f => f.driverId)}
                />

                {/* Loading Overlay */}
                <AnimatePresence>
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        ...styles.loadingOverlay,
                        background: 'rgba(255, 255, 255, 0.5)',
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <Loader2 size={40} color="#059669" className="animate-spin" />
                        <p style={{ margin: '16px 0 0', color: '#0f172a', fontSize: '14px', fontWeight: '500' }}>
                          Searching drivers...
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Légende de la carte */}
                <div style={styles.mapLegend}>
                  <p style={{ margin: '0 0 8px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>{t.legend}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e', border: '2px solid white' }} />
                      <span style={{ fontSize: '12px', color: '#0f172a' }}>{t.availableDriver}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#94a3b8', border: '2px solid white' }} />
                      <span style={{ fontSize: '12px', color: '#0f172a' }}>{t.busyDriver}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fbbf24', border: '2px solid white' }} />
                      <span style={{ fontSize: '12px', color: '#0f172a' }}>Favorite</span>
                    </div>
                  </div>
                </div>

                {/* Statistiques en overlay */}
                <div style={styles.statsOverlay}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#059669' }}>{totalDrivers}</p>
                      <p style={{ margin: 0, fontSize: '10px', color: '#64748b', textTransform: 'uppercase' }}>{t.drivers}</p>
                    </div>
                    <div style={{ width: '1px', height: '30px', background: 'rgba(0,0,0,0.1)' }} />
                    <div>
                      <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#059669' }}>{availableDrivers.length}</p>
                      <p style={{ margin: 0, fontSize: '10px', color: '#64748b', textTransform: 'uppercase' }}>{t.available}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Barre d'actions */}
            {showResults && matchedDrivers.length > 0 && (
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <button
                  onClick={clearResults}
                  style={styles.secondaryButton}
                >
                  <X size={16} />
                  {t.clearResults}
                </button>
                
                <button
                  onClick={() => exportToPDF(matchedDrivers, query)}
                  style={styles.secondaryButton}
                >
                  <Download size={16} />
                  {t.export}
                </button>
                
                {selectedForComparison.length >= 2 && (
                  <button
                    onClick={() => setShowComparison(true)}
                    style={{
                      ...styles.primaryButton,
                      width: 'auto',
                      padding: '10px 20px',
                    }}
                  >
                    <TrendingUpIcon size={16} />
                    {t.compare} ({selectedForComparison.length})
                  </button>
                )}
                
                <button
                  onClick={() => window.print()}
                  style={styles.secondaryButton}
                >
                  <Printer size={16} />
                  Print
                </button>
                
                <button
                  onClick={() => {
                    navigator.share?.({
                      title: 'Logistics Search Results',
                      text: `${matchedDrivers.length} drivers found`,
                    }).catch(() => {});
                  }}
                  style={styles.secondaryButton}
                >
                  <Share2 size={16} />
                  Share
                </button>
              </div>
            )}

            {/* Résultats - Cartes conducteurs */}
            <AnimatePresence>
              {showDriverCards && matchedDrivers.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div style={{
                    background: 'rgba(5, 150, 105, 0.8)',
                    backdropFilter: 'blur(8px)',
                    padding: '16px 24px',
                    borderRadius: '16px',
                    marginBottom: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                  }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: 'white' }}>
                        {matchedDrivers.length} Drivers Found
                      </p>
                      <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
                        Based on your route and volume needs
                      </p>
                    </div>
                    
                    {/* Filtres rapides */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <select
                        onChange={(e) => {
                          if (e.target.value === 'rating') {
                            setMatchedDrivers(prev => [...prev].sort((a, b) => b.rating - a.rating));
                          } else if (e.target.value === 'price') {
                            setMatchedDrivers(prev => [...prev].sort((a, b) => a.pricePerKm - b.pricePerKm));
                          } else if (e.target.value === 'available') {
                            setMatchedDrivers(prev => [...prev].sort((a, b) => (b.available ? 1 : 0) - (a.available ? 1 : 0)));
                          } else if (e.target.value === 'reliability') {
                            setMatchedDrivers(prev => [...prev].sort((a, b) => (b.reliabilityScore || 0) - (a.reliabilityScore || 0)));
                          }
                        }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '10px',
                          border: '1px solid rgba(255,255,255,0.3)',
                          background: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(4px)',
                          color: 'white',
                          fontSize: '12px',
                        }}
                      >
                        <option value="">Sort by</option>
                        <option value="rating">Rating</option>
                        <option value="price">Price</option>
                        <option value="available">Availability</option>
                        <option value="reliability">Reliability</option>
                      </select>
                      
                      <button
                        onClick={clearResults}
                        style={{
                          padding: '8px 16px',
                          background: 'rgba(255,255,255,0.2)',
                          backdropFilter: 'blur(4px)',
                          border: '1px solid rgba(255,255,255,0.3)',
                          borderRadius: '10px',
                          color: 'white',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                    {matchedDrivers.slice(0, 12).map((driver, idx) => {
                      const isFavorite = favoriteDrivers.some(f => f.driverId === driver.id);
                      const isSelectedForComparison = selectedForComparison.some(d => d.id === driver.id);
                      const vehiclePhotos = getVehiclePhotos(driver);
                      
                      return (
                      <motion.div
                        key={driver.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        style={{
                          ...styles.driverCard,
                          border: isSelectedForComparison ? '2px solid #059669' : '1px solid rgba(255, 255, 255, 0.3)',
                        }}
                      >
                        {/* Bouton favori */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(driver);
                          }}
                          style={{
                            ...styles.favoriteButton,
                            position: 'absolute',
                            top: '20px',
                            right: '20px',
                            background: isFavorite ? 'rgba(251, 191, 36, 0.9)' : 'rgba(255, 255, 255, 0.5)',
                            borderColor: isFavorite ? 'rgba(251, 191, 36, 0.5)' : 'rgba(0, 0, 0, 0.1)',
                          }}
                        >
                          <Star 
                            size={14} 
                            color={isFavorite ? 'white' : '#64748b'} 
                            fill={isFavorite ? 'white' : 'none'}
                          />
                        </button>
                        
                        {/* Bouton comparaison */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleComparison(driver);
                          }}
                          style={{
                            ...styles.favoriteButton,
                            position: 'absolute',
                            top: '20px',
                            right: '60px',
                            background: isSelectedForComparison ? 'rgba(5, 150, 105, 0.9)' : 'rgba(255, 255, 255, 0.5)',
                            borderColor: isSelectedForComparison ? 'rgba(5, 150, 105, 0.5)' : 'rgba(0, 0, 0, 0.1)',
                          }}
                        >
                          <TrendingUpIcon 
                            size={14} 
                            color={isSelectedForComparison ? 'white' : '#64748b'} 
                          />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                          <img
                            src={driver.photoUrl}
                            alt={driver.name}
                            style={{ width: '56px', height: '56px', borderRadius: '50%', border: '3px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>{driver.name}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                              <StatusBadge available={driver.available} />
                              <RatingStars rating={driver.rating} />
                              <TrustBadge score={driver.reliabilityScore || 95} />
                            </div>
                          </div>
                        </div>

                        {/* Numéro Fayda */}
                        <div style={{ 
                          padding: '8px 12px', 
                          background: 'rgba(5, 150, 105, 0.1)', 
                          borderRadius: '10px', 
                          marginBottom: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          border: '1px solid rgba(5, 150, 105, 0.2)'
                        }}>
                          <Shield size={14} color="#059669" />
                          <span style={{ fontSize: '11px', fontWeight: '600', color: '#065f46' }}>
                            {t.faydaNumber}: {driver.faydaNumber || 'FD-2024-00' + driver.id.slice(0,4)}
                          </span>
                        </div>

                        {/* Galerie photos du véhicule */}
                        <div style={{ marginBottom: '12px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Camera size={12} /> {t.gallery} (3 {t.photos})
                          </p>
                          <div style={styles.photoGallery}>
                            {vehiclePhotos.map((photo, i) => (
                              <img
                                key={i}
                                src={photo}
                                alt={`Véhicule ${i+1}`}
                                style={styles.galleryImage}
                              />
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '12px' }}>
                          <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                            <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Vehicle</p>
                            <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#0f172a' }}>{VEHICLE_LABELS[driver.vehicleType].label}</p>
                            <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#94a3b8' }}>{driver.vehiclePlate}</p>
                          </div>
                          <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                            <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Capacity</p>
                            <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#0f172a' }}>{driver.capacity} t</p>
                          </div>
                        </div>

                        <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(240, 253, 244, 0.5)', border: '1px solid rgba(220, 252, 231, 0.5)', marginBottom: '12px' }}>
                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>ROUTE</p>
                          <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: '600', color: '#166534' }}>
                            {driver.route.origin} → {driver.route.destination}
                          </p>
                          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#64748b' }}>
                            {driver.route.distance} km • {driver.pricePerKm} ETB/km
                          </p>
                        </div>

                        {/* Statistiques du conducteur */}
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(3, 1fr)', 
                          gap: '8px', 
                          marginBottom: '12px',
                          padding: '8px',
                          background: 'rgba(241, 245, 249, 0.5)',
                          borderRadius: '12px'
                        }}>
                          <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#0f172a' }}>{driver.tripsCompleted || 124}</p>
                            <p style={{ margin: 0, fontSize: '8px', color: '#64748b', textTransform: 'uppercase' }}>Trips</p>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#0f172a' }}>{driver.experience}+</p>
                            <p style={{ margin: 0, fontSize: '8px', color: '#64748b', textTransform: 'uppercase' }}>Years</p>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#0f172a' }}>{new Date().getFullYear() - 2020}</p>
                            <p style={{ margin: 0, fontSize: '8px', color: '#64748b', textTransform: 'uppercase' }}>Member</p>
                          </div>
                        </div>

                        {/* Prix estimé pour la mission */}
                        {query.volume > 0 && (
                          <div style={{ marginBottom: '12px', padding: '10px', borderRadius: '12px', background: 'rgba(254, 243, 199, 0.5)', border: '1px solid rgba(253, 230, 138, 0.5)' }}>
                            <p style={{ margin: 0, fontSize: '10px', color: '#92400e' }}>ESTIMATED PRICE</p>
                            <p style={{ margin: '2px 0 0', fontSize: '15px', fontWeight: '700', color: '#92400e' }}>
                              {driver.proposedPrice?.toFixed(0)} ETB
                            </p>
                            <p style={{ margin: '2px 0 0', fontSize: '10px', color: '#92400e' }}>
                              ≈ {(driver.proposedPrice / 55).toFixed(2)} USD
                            </p>
                          </div>
                        )}

                        {/* Score de matching */}
                        {driver.matchScore && (
                          <div style={{ marginBottom: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                              <span style={{ fontSize: '10px', color: '#64748b' }}>Matching Score</span>
                              <span style={{ fontSize: '11px', fontWeight: '600', color: driver.matchScore > 80 ? '#059669' : driver.matchScore > 50 ? '#f59e0b' : '#ef4444' }}>
                                {driver.matchScore}%
                              </span>
                            </div>
                            <div style={{ width: '100%', height: '4px', background: 'rgba(226, 232, 240, 0.5)', borderRadius: '2px' }}>
                              <div style={{
                                width: `${driver.matchScore}%`,
                                height: '100%',
                                background: driver.matchScore > 80 ? '#059669' : driver.matchScore > 50 ? '#f59e0b' : '#ef4444',
                                borderRadius: '2px',
                              }} />
                            </div>
                          </div>
                        )}

                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDriverSelect(driver);
                          }}
                          style={{
                            width: '100%',
                            padding: '12px',
                            background: 'rgba(5, 150, 105, 0.9)',
                            backdropFilter: 'blur(4px)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          <Package size={14} />
                          {t.viewDetails}
                        </motion.button>
                      </motion.div>
                    )})}
                  </div>

                  {matchedDrivers.length > 12 && (
                    <p style={{ margin: '16px 0 0', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>
                      Showing 12 drivers out of {matchedDrivers.length}. Use filters to refine results.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Modal de comparaison */}
      <AnimatePresence>
        {showComparison && selectedForComparison.length > 0 && (
          <ComparisonModal
            drivers={selectedForComparison}
            onClose={() => setShowComparison(false)}
            onSelect={(driver) => {
              setSelectedDriver(driver);
              setShowModal(true);
              setShowComparison(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Modal des détails du conducteur */}
      <AnimatePresence>
        {showModal && selectedDriver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={styles.modalGlass}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid rgba(0, 0, 0, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <img
                    src={selectedDriver.photoUrl}
                    alt={selectedDriver.name}
                    style={{ width: '72px', height: '72px', borderRadius: '50%', border: '3px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                  />
                  <div>
                    <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>{selectedDriver.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                      <StatusBadge available={selectedDriver.available} />
                      <RatingStars rating={selectedDriver.rating} />
                      <TrustBadge score={selectedDriver.reliabilityScore || 95} />
                    </div>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '8px',
                    border: 'none',
                    background: 'rgba(241, 245, 249, 0.5)',
                    backdropFilter: 'blur(4px)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} style={{ color: '#64748b' }} />
                </motion.button>
              </div>

              <div style={{ padding: '24px', overflowY: 'auto' as const, maxHeight: '60vh' }}>
                {/* Numéro Fayda et documents */}
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={16} style={{ color: '#059669' }} />
                    Trusted Documents
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>{t.faydaNumber}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.faydaNumber || 'FD-2024-00' + selectedDriver.id.slice(0,4)}
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>{t.license}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.licenseNumber || 'DL-2023-00' + selectedDriver.id.slice(0,4)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Galerie complète */}
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Camera size={16} style={{ color: '#059669' }} />
                    {t.gallery}
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    {getVehiclePhotos(selectedDriver).map((photo, i) => (
                      <img
                        key={i}
                        src={photo}
                        alt={`Véhicule ${i+1}`}
                        style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '12px' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Informations du véhicule */}
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Car size={16} style={{ color: '#059669' }} />
                    Vehicle Information
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Type</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {VEHICLE_LABELS[selectedDriver.vehicleType].label}
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Plate</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.vehiclePlate}
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Capacity</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.capacity} tons
                      </p>
                    </div>
                  </div>
                </div>

                {/* Route */}
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Navigation size={16} style={{ color: '#059669' }} />
                    ROUTE
                  </h4>
                  <div style={{ padding: '16px', borderRadius: '14px', background: 'rgba(240, 253, 244, 0.5)', border: '1px solid rgba(220, 252, 231, 0.5)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>Start</p>
                        <p style={{ margin: '2px 0 0', fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.origin}</p>
                      </div>
                      <ChevronRight size={20} style={{ color: '#64748b' }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>End</p>
                        <p style={{ margin: '2px 0 0', fontSize: '15px', fontWeight: '600', color: '#166534' }}>{selectedDriver.route.destination}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', paddingTop: '12px', borderTop: '1px solid rgba(220, 252, 231, 0.5)', flexWrap: 'wrap' }}>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Distance</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.distance} km</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Duration</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.estimatedTime} h</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Price/km</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#059669' }}>{selectedDriver.pricePerKm} ETB</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Historique et stats */}
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <TrendingUpIcon size={16} style={{ color: '#059669' }} />
                    Statistics
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#059669' }}>{selectedDriver.tripsCompleted || 124}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '10px', color: '#64748b' }}>Trips</p>
                    </div>
                    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#059669' }}>{selectedDriver.experience}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '10px', color: '#64748b' }}>Years</p>
                    </div>
                    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)', textAlign: 'center' }}>
                      <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#059669' }}>{new Date().getFullYear() - 2020}</p>
                      <p style={{ margin: '4px 0 0', fontSize: '10px', color: '#64748b' }}>Member</p>
                    </div>
                  </div>
                </div>

                {/* Estimation du prix pour la mission */}
                {query.volume > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <DollarSign size={16} style={{ color: '#059669' }} />
                      Estimation for your job
                    </h4>
                    <div style={{ padding: '16px', borderRadius: '14px', background: 'rgba(254, 243, 199, 0.5)', border: '1px solid rgba(253, 230, 138, 0.5)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#92400e' }}>Volume:</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#92400e' }}>{query.volume} tons</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#92400e' }}>Distance:</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#92400e' }}>{selectedDriver.route.distance} km</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#92400e' }}>Urgency:</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#92400e', textTransform: 'capitalize' }}>{query.urgency}</span>
                      </div>
                      <div style={{ height: '1px', background: 'rgba(253, 230, 138, 0.5)', margin: '12px 0' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '16px', fontWeight: '700', color: '#92400e' }}>Total estimated:</span>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '20px', fontWeight: '700', color: '#92400e' }}>
                            {(() => {
                              const basePrice = selectedDriver.route.distance * selectedDriver.pricePerKm;
                              const volumeMultiplier = Math.ceil(query.volume / 5) * 0.1;
                              const urgencyMultiplier = query.urgency === 'urgent' ? 1.2 : 
                                                      query.urgency === 'emergency' ? 1.5 : 1;
                              return (basePrice * (1 + volumeMultiplier) * urgencyMultiplier).toFixed(0);
                            })()} ETB
                          </span>
                          <br />
                          <span style={{ fontSize: '12px', color: '#92400e' }}>
                            ≈ {((selectedDriver.route.distance * selectedDriver.pricePerKm * (1 + Math.ceil(query.volume / 5) * 0.1) * (query.urgency === 'urgent' ? 1.2 : query.urgency === 'emergency' ? 1.5 : 1)) / 55).toFixed(2)} USD
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Contact */}
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Phone size={16} style={{ color: '#059669' }} />
                    Contact
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Phone size={16} style={{ color: '#64748b' }} />
                        <span style={{ fontSize: '14px', color: '#0f172a' }}>{selectedDriver.phone1}</span>
                      </div>
                      <motion.a
                        href={`tel:${selectedDriver.phone1}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                          padding: '8px 16px',
                          background: 'rgba(5, 150, 105, 0.9)',
                          backdropFilter: 'blur(4px)',
                          color: 'white',
                          borderRadius: '10px',
                          fontSize: '12px',
                          fontWeight: '600',
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <PhoneCall size={14} />
                        {t.call}
                      </motion.a>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(248, 250, 252, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Phone size={16} style={{ color: '#64748b' }} />
                        <span style={{ fontSize: '14px', color: '#0f172a' }}>{selectedDriver.phone2}</span>
                      </div>
                      <motion.a
                        href={`tel:${selectedDriver.phone2}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                          padding: '8px 16px',
                          background: 'rgba(5, 150, 105, 0.9)',
                          backdropFilter: 'blur(4px)',
                          color: 'white',
                          borderRadius: '10px',
                          fontSize: '12px',
                          fontWeight: '600',
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <PhoneCall size={14} />
                        {t.call}
                      </motion.a>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(0, 0, 0, 0.1)', display: 'flex', gap: '12px' }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'rgba(255, 255, 255, 0.5)',
                    backdropFilter: 'blur(4px)',
                    color: '#64748b',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  {t.close}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAssignJob(selectedDriver)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'rgba(5, 150, 105, 0.9)',
                    backdropFilter: 'blur(4px)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <Package size={16} />
                  {t.assignJob}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Available Drivers Modal */}
      <AnimatePresence>
        {showAvailableDriversModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => setShowAvailableDriversModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{ ...styles.modalGlass, maxWidth: '600px', maxHeight: '80vh' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ padding: '20px', borderBottom: '1px solid rgba(0, 0, 0, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>
                  {driverFilter === 'available' ? 'Available Drivers' : driverFilter === 'busy' ? 'Busy Drivers' : 'All Drivers'}
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowAvailableDriversModal(false)}
                  style={{ padding: '8px', border: 'none', background: 'rgba(241, 245, 249, 0.5)', borderRadius: '10px', cursor: 'pointer' }}
                >
                  <X size={18} style={{ color: '#64748b' }} />
                </motion.button>
              </div>
              
              {/* Filter tabs */}
              <div style={{ padding: '12px 20px', display: 'flex', gap: '8px', borderBottom: '1px solid rgba(0, 0, 0, 0.05)' }}>
                <button
                  onClick={() => setDriverFilter('all')}
                  style={{
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    background: driverFilter === 'all' ? '#059669' : '#f1f5f9',
                    color: driverFilter === 'all' ? 'white' : '#64748b',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '13px'
                  }}
                >
                  All ({DRIVERS_DATA.length})
                </button>
                <button
                  onClick={() => setDriverFilter('available')}
                  style={{
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    background: driverFilter === 'available' ? '#059669' : '#f1f5f9',
                    color: driverFilter === 'available' ? 'white' : '#64748b',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '13px'
                  }}
                >
                  Available ({DRIVERS_DATA.filter(d => d.available).length})
                </button>
                <button
                  onClick={() => setDriverFilter('busy')}
                  style={{
                    padding: '8px 16px',
                    border: 'none',
                    borderRadius: '8px',
                    background: driverFilter === 'busy' ? '#059669' : '#f1f5f9',
                    color: driverFilter === 'busy' ? 'white' : '#64748b',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '13px'
                  }}
                >
                  Busy ({DRIVERS_DATA.filter(d => !d.available).length})
                </button>
              </div>

              <div style={{ padding: '16px', overflowY: 'auto', maxHeight: 'calc(80vh - 140px)' }}>
                {DRIVERS_DATA.filter(d => driverFilter === 'all' ? true : driverFilter === 'available' ? d.available : !d.available).map(driver => (
                  <motion.div
                    key={driver.id}
                    whileHover={{ scale: 1.01 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      marginBottom: '8px',
                      background: 'white',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      cursor: 'pointer'
                    }}
                    onClick={() => { setSelectedDriver(driver); setShowModal(true); setShowAvailableDriversModal(false); }}
                  >
                    <img
                      src={driver.photoUrl}
                      alt={driver.name}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '600', color: '#0f172a' }}>{driver.name}</span>
                        <StatusBadge available={driver.available} />
                      </div>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>
                        {driver.vehicleType} • {driver.licenseNumber}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <RatingStars rating={driver.rating} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Destinations Modal */}
      <AnimatePresence>
        {showDestinationsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
            onClick={() => setShowDestinationsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'white',
                borderRadius: '20px',
                maxWidth: '600px',
                width: '90%',
                maxHeight: '80vh',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              }}
            >
              {/* Header */}
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #166534 0%, #15803d 100%)',
                color: 'white',
              }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>Destinations Available</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', opacity: 0.9 }}>{allDestinations.length} destinations • {favoriteDestinations.length} favorites</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowDestinationsModal(false)}
                  style={{ padding: '8px', border: 'none', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', cursor: 'pointer', color: 'white' }}
                >
                  <X size={20} />
                </motion.button>
              </div>

              {/* Destinations List */}
              <div style={{ padding: '16px', overflowY: 'auto', maxHeight: 'calc(80vh - 140px)' }}>
                {/* Favorites Section */}
                {favoriteDestinations.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 600, color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Star size={14} fill="#ef4444" /> Your Favorites
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {favoriteDestinations.map(dest => (
                        <motion.div
                          key={`fav-${dest}`}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => toggleDestinationFavorite(dest)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 12px',
                            background: '#fef2f2',
                            borderRadius: '20px',
                            border: '1px solid #fecaca',
                            cursor: 'pointer',
                          }}
                        >
                          <Star size={14} fill="#ef4444" color="#ef4444" />
                          <span style={{ fontSize: '13px', fontWeight: 500, color: '#991b1b' }}>{dest}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* All Destinations */}
                <h3 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 600, color: '#64748b' }}>
                  All Destinations ({allDestinations.length})
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                  {allDestinations.map(destination => {
                    const isFavorite = favoriteDestinations.includes(destination);
                    return (
                      <motion.div
                        key={destination}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleDestinationFavorite(destination)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px',
                          background: isFavorite ? '#fef2f2' : '#f8fafc',
                          borderRadius: '12px',
                          border: isFavorite ? '1px solid #fecaca' : '1px solid #e2e8f0',
                          cursor: 'pointer',
                        }}
                      >
                        <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{destination}</span>
                        <Star 
                          size={16} 
                          fill={isFavorite ? '#ef4444' : 'none'} 
                          color={isFavorite ? '#ef4444' : '#94a3b8'} 
                        />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LogisticsManagement;