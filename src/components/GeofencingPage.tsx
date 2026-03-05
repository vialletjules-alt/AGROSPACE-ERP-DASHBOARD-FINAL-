'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, Circle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
// @ts-ignore
import 'leaflet/dist/leaflet.css';
import { 
  MapPin, 
  RotateCcw, 
  Save, 
  Printer, 
  Edit3, 
  AlertCircle,
  Compass,
  Navigation,
  CheckCircle2,
  X,
  Lock,
  Smartphone,
  Leaf,
  Camera,
  Wifi,
  WifiOff,
  AlertTriangle,
  Info,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  RefreshCw,
  Layers,
  Library,
  Play,
  Square,
  Check
} from 'lucide-react';
import { getCropColor, CROP_COLORS } from '../Dasboard /cropColors';

// Simple throttle implementation
function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png ',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png ',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png ',
});

// Ethiopian crops list
const ETHIOPIAN_CROPS = [
  "Teff", "Wheat", "Barley", "Maize", "Sorghum", "Finger Millet", "Oats", "Rice",
  "Sesame", "Soybean", "Groundnut", "Linseed", "Safflower", "Rapeseed", "Neug",
  "Faba Beans", "Field Peas", "Haricot Beans (White)", "Haricot Beans (Red)", 
  "Chick-Peas", "Lentils", "Grass Peas", "Mung Bean", "Fenugreek", "Gibto",
  "Coffee", "Avocado", "Mango", "Banana", "Tomato", "Onion", "Garlic", "Cabbage",
  "Lettuce", "Kale", "Leeks", "Potato", "Sweet Potato", "Beetroot", "Carrot",
  "Pepper", "Chili", "Okra", "Swiss Chard", "Spinach", "Cauliflower", "Broccoli",
  "Zucchini", "Cucumber", "Pumpkin"
];

interface Point {
  lat: number;
  lng: number;
  timestamp: number;
  isAngle?: boolean;
  photo?: string;
  accuracy?: number;
}

// EUDR Compliance Questionnaire Interface
interface EUDRQuestionnaire {
  landUse2019: string;
  landUse2020: string;
  landUse2021: string;
  landUse2022: string;
  landUse2023: string;
  landUse2024: string;
  noDeforestation: boolean;
  deforestationDate?: string;
  deforestationCause?: string;
  hasForestCoverDoc: boolean;
  forestCoverDocType?: string;
  satelliteImageryAvailable: boolean;
  imagerySource?: string;
  communityConsentObtained: boolean;
  consentDate?: string;
  consentDocNumber?: string;
  carbonStockAssessed: boolean;
  carbonStockTonnes?: number;
  biodiversityAssessed: boolean;
  biodiversityScore?: number;
  waterSourceProtected: boolean;
  protectionMeasures?: string;
  soilConservationMeasures: boolean;
  soilMeasuresDetails?: string;
  isOrganicCertified: boolean;
  certificationBody?: string;
  certificationNumber?: string;
  photos: string[];
  complianceStatus: 'pending' | 'compliant' | 'non-compliant' | 'review_required';
}

const getDefaultEUDRQuestionnaire = (): EUDRQuestionnaire => ({
  landUse2019: '',
  landUse2020: '',
  landUse2021: '',
  landUse2022: '',
  landUse2023: '',
  landUse2024: '',
  noDeforestation: false,
  hasForestCoverDoc: false,
  satelliteImageryAvailable: false,
  communityConsentObtained: false,
  carbonStockAssessed: false,
  biodiversityAssessed: false,
  waterSourceProtected: false,
  soilConservationMeasures: false,
  isOrganicCertified: false,
  photos: [],
  complianceStatus: 'pending',
});

interface PlotData {
  id: string;
  firstName: string;
  lastName: string;
  plotId: string;
  faydaId: string;
  phone: string;
  locationName: string;
  sizeHa: number;
  crop: string;
  variety: string;
  status: 'preparation' | 'culture' | 'harvested' | 'fallow';
  questionnaire: {
    plantHealth: Record<string, boolean>;
    threats: Record<string, boolean>;
    waterSoil: Record<string, boolean>;
    maintenance: Record<string, boolean>;
    infrastructure: Record<string, boolean>;
  };
  eudrStatus?: 'pending' | 'approved' | 'rejected' | 'not_applicable';
  eudrDeforestationFree?: boolean;
  eudrLandUseRight?: boolean;
  eudrTraceability?: boolean;
  eudrProductionDate?: string;
  eudrGeolocation?: string;
  eudrQuestionnaire?: EUDRQuestionnaire;
  points: Point[];
  photos?: string[];
  createdAt: string;
  quality?: {
    score: number;
    warnings: string[];
    averageAccuracy: number;
  };
}

type PlotStatus = typeof PLOT_STATUSES[number]['value'];

const PLOT_STATUSES = [
  { value: 'preparation', label: 'In Preparation', color: '#eab308' },
  { value: 'culture', label: 'Growing', color: '#22c55e' },
  { value: 'harvested', label: 'Harvested', color: '#3b82f6' },
  { value: 'fallow', label: 'Fallow', color: '#6b7280' }
] as const;

type GeolocationErrorCode = 1 | 2 | 3;

const GEOLOCATION_ERROR_MESSAGES: Record<GeolocationErrorCode, string> = {
  1: "Permission denied - Enable location in settings",
  2: "GPS signal too weak - Move to an open area",
  3: "Timeout exceeded - Check your connection"
};

// Glassmorphism styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 80%)',
    color: '#1e293b',
    position: 'relative',
    overflow: 'hidden',
  },
  header: {
    position: 'fixed',
    top: 8,
    left: 100,
    right: 8,
    zIndex: 500,
    background: 'rgba(255, 255, 255, 0.10)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    padding: '12px 20px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logo: {
    width: '40px',
    height: '40px',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
  },
  title: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#ffffff',
    margin: 0,
  },
  subtitle: {
    fontSize: '12px',
    color: '#ffffff',
    margin: 0,
  },
  mainContainer: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  mapContainer: {
    height: '100vh',
    width: '100vw',
    position: 'relative',
  },
  floatingControls: {
    position: 'fixed',
    bottom: 24,
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1000,
    display: 'flex',
    gap: '12px',
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    padding: '12px 24px',
    borderRadius: '50px',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
  },
  statsOverlay: {
    position: 'fixed',
    top: 100,
    right: 24,
    zIndex: 1000,
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    padding: '20px',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    minWidth: '200px',
  },
  qualityIndicator: {
    position: 'fixed',
    top: 100,
    left: 24,
    zIndex: 1000,
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    padding: '16px 20px',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    fontSize: '14px',
  },
  glassButton: {
    padding: '12px 24px',
    borderRadius: '50px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    background: 'rgba(255, 255, 255, 0.3)',
    color: '#ffffff',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: 'white',
    border: 'none',
  },
  dangerButton: {
    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    color: 'white',
    border: 'none',
  },
  secondaryButton: {
    background: 'rgba(255, 255, 255, 0.9)',
    color: '#1e293b',
  },
  simulationButton: {
    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    color: 'white',
    border: 'none',
  },
  settingsBar: {
    display: 'flex',
    gap: '8px',
    padding: '6px 12px',
    background: 'transparent', // Suppression du fond blanc
    borderRadius: '50px',
  },
  settingButton: {
    padding: '8px',
    borderRadius: '50%',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  settingButtonActive: {
    background: '#10b981',
    color: 'white',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    overflowY: 'auto',
  },
  glassModal: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: '24px',
    border: '1px solid rgba(255, 255, 255, 0.8)',
    boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
    maxWidth: '900px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeader: {
    padding: '24px 32px',
    borderBottom: '1px solid rgba(226, 232, 240, 0.8)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    zIndex: 10,
    borderRadius: '24px 24px 0 0',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: 0,
  },
  modalBody: {
    padding: '32px',
  },
  instructionModal: {
    maxWidth: '600px',
  },
  instructionStep: {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px',
    alignItems: 'flex-start',
  },
  instructionNumber: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 'bold',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
  },
  stepIndicator: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    padding: '16px',
    background: 'rgba(241, 245, 249, 0.8)',
    borderRadius: '12px',
  },
  step: {
    flex: 1,
    padding: '10px',
    textAlign: 'center' as const,
    borderRadius: '8px',
    fontSize: '12px',
    color: '#64748b',
    background: 'rgba(255, 255, 255, 0.5)',
    transition: 'all 0.3s',
  },
  stepActive: {
    background: '#10b981',
    color: 'white',
    fontWeight: 600,
  },
  stepCompleted: {
    background: 'rgba(16, 185, 129, 0.2)',
    color: '#059669',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    background: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid rgba(203, 213, 225, 0.5)',
    borderRadius: '12px',
    color: '#1e293b',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s',
  },
  select: {
    width: '100%',
    padding: '14px 18px',
    background: 'rgba(255, 255, 255, 0.9)',
    border: '1px solid rgba(203, 213, 225, 0.5)',
    borderRadius: '12px',
    color: '#1e293b',
    fontSize: '14px',
    cursor: 'pointer',
    outline: 'none',
  },
  checkboxGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px',
    background: 'rgba(241, 245, 249, 0.6)',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '1px solid rgba(226, 232, 240, 0.5)',
  },
  section: {
    marginBottom: '28px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1e293b',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  actionButtons: {
    display: 'flex',
    gap: '16px',
    paddingTop: '24px',
    borderTop: '1px solid rgba(226, 232, 240, 0.8)',
  },
  toast: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    padding: '16px 24px',
    borderRadius: '16px',
    background: 'rgba(30, 41, 59, 0.95)',
    backdropFilter: 'blur(12px)',
    color: 'white',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    zIndex: 3000,
    animation: 'slideIn 0.3s ease',
    maxWidth: '400px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  toastError: {
    background: 'rgba(220, 38, 38, 0.95)',
  },
  toastSuccess: {
    background: 'rgba(16, 185, 129, 0.95)',
  },
  toastWarning: {
    background: 'rgba(245, 158, 11, 0.95)',
  },
  libraryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
    padding: '20px',
  },
  plotCard: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    padding: '20px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
  },
  plotCardSelected: {
    border: '2px solid #10b981',
    boxShadow: '0 8px 32px rgba(16, 185, 129, 0.2)',
  },
  progressBar: {
    width: '100%',
    height: '6px',
    background: 'rgba(226, 232, 240, 0.5)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginTop: '8px',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #10b981, #059669)',
    transition: 'width 0.3s ease',
  },
  mapTypeButton: {
    position: 'fixed',
    bottom: 100,
    right: 24,
    zIndex: 1000,
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  // Nouveaux styles pour les boutons de zoom en haut à gauche
  zoomControlsTopLeft: {
    position: 'fixed',
    top: 100,
    left: 24,
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  zoomButton: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(12px)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1e293b',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s',
  },
};

// Toast Component
interface ToastProps {
  message: string;
  type: 'error' | 'success' | 'warning' | 'info';
  duration?: number;
  onClose: () => void;
  action?: string;
  onAction?: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, duration = 5000, onClose, action, onAction }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'error': return <AlertCircle size={20} />;
      case 'success': return <CheckCircle2 size={20} />;
      case 'warning': return <AlertTriangle size={20} />;
      case 'info': return <Info size={20} />;
    }
  };

  const getStyle = () => {
    const baseStyle = { ...styles.toast };
    switch (type) {
      case 'error': return { ...baseStyle, ...styles.toastError };
      case 'success': return { ...baseStyle, ...styles.toastSuccess };
      case 'warning': return { ...baseStyle, ...styles.toastWarning };
      default: return baseStyle;
    }
  };

  return (
    <div style={getStyle()}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {getIcon()}
        <span style={{ flex: 1 }}>{message}</span>
        {action && onAction && (
          <button
            onClick={onAction}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '6px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {action}
          </button>
        )}
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            opacity: 0.7,
          }}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default function GeofencingPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [currentAccuracy, setCurrentAccuracy] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  // User's initial position (geolocated on page load)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [userLocationAccuracy, setUserLocationAccuracy] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [savedPlots, setSavedPlots] = useState<PlotData[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<PlotData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [simulationModeActive, setSimulationModeActive] = useState(false);
  const [mapType, setMapType] = useState<'street' | 'satellite'>('street');
  const [adminPassword, setAdminPassword] = useState('');
  const simulationIntervalRef = useRef<number | null>(null);
  const isSimulationMode = simulationModeActive;
  
  // User preferences
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [toasts, setToasts] = useState<Array<{ id: number; props: Omit<ToastProps, 'onClose'> }>>([]);
  let nextToastId = useRef(0);
  
  // Multi-step form state
  const [formStep, setFormStep] = useState(0);
  const formSteps = ['Information', 'Crop', 'Questionnaire', 'EUDR', 'Photos'];
  
  // EUDR Compliance State
  const [eudrQuestionnaire, setEudrQuestionnaire] = useState<EUDRQuestionnaire>(getDefaultEUDRQuestionnaire());
  const [eudrPhotos, setEudrPhotos] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<Partial<PlotData>>({
    firstName: '',
    lastName: '',
    plotId: '',
    faydaId: '',
    phone: '',
    locationName: '',
    crop: '',
    variety: '',
    status: 'preparation',
    questionnaire: {
      plantHealth: {},
      threats: {},
      waterSoil: {},
      maintenance: {},
      infrastructure: {},
    }
  });

  const watchIdRef = useRef<number | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  // Référence pour stocker la dernière position avec haute précision
  const highAccuracyPositionRef = useRef<{lat: number; lng: number; accuracy: number} | null>(null);

  // Toast functions
  const showToast = useCallback((
    message: string, 
    type: 'error' | 'success' | 'warning' | 'info' = 'info',
    duration?: number,
    action?: string,
    onAction?: () => void
  ) => {
    const id = nextToastId.current++;
    setToasts(prev => [...prev, { 
      id, 
      props: { message, type, duration, action, onAction }
    }]);
  }, []);

  const closeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Sound feedback
  const playSound = useCallback((type: 'point' | 'angle' | 'complete' | 'error') => {
    if (!soundEnabled) return;
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    switch (type) {
      case 'point':
        oscillator.frequency.value = 440;
        gainNode.gain.value = 0.1;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.1);
        break;
      case 'angle':
        oscillator.frequency.value = 880;
        gainNode.gain.value = 0.2;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.3);
        break;
      case 'complete':
        oscillator.frequency.value = 523.25;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.2);
        setTimeout(() => {
          const osc2 = ctx.createOscillator();
          osc2.frequency.value = 659.25;
          osc2.connect(gainNode);
          osc2.start();
          osc2.stop(ctx.currentTime + 0.2);
        }, 200);
        break;
      case 'error':
        oscillator.frequency.value = 220;
        gainNode.gain.value = 0.3;
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.3);
        break;
    }
  }, [soundEnabled]);

  // Haptic feedback
  const vibrate = useCallback((pattern: number | number[]) => {
    if (hapticEnabled && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, [hapticEnabled]);

  // Vérification de la précision de la position (seuil de 1 mètre)
  const checkPositionAccuracy = useCallback((accuracy: number): boolean => {
    return accuracy <= 1; // Seuil de 1 mètre pour une position exacte
  }, []);

  // Geolocation permission
  const requestGeolocationPermission = useCallback(async () => {
    try {
      if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', 'error');
        return false;
      }

      const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      
      if (permission.state === 'denied') {
        showToast(
          'Location permission denied. Enable it in settings to use geofencing.',
          'error',
          10000,
          'Settings',
          () => {
            if (navigator.userAgent.includes('iOS')) {
              window.location.href = 'app-settings:';
            } else {
              window.location.href = 'chrome://settings/content/location';
            }
          }
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Permission check error:', error);
      return true;
    }
  }, [showToast]);

  // Distance calculation
  const calculateDistance = (p1: Point, p2: Point): number => {
    const R = 6371e3;
    const φ1 = p1.lat * Math.PI / 180;
    const φ2 = p2.lat * Math.PI / 180;
    const Δφ = (p2.lat - p1.lat) * Math.PI / 180;
    const Δλ = (p2.lng - p1.lng) * Math.PI / 180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Area calculation
  const calculateArea = (pts: Point[]): number => {
    if (pts.length < 3) return 0;
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      area += pts[i].lng * pts[j].lat;
      area -= pts[j].lng * pts[i].lat;
    }
    area = Math.abs(area) / 2;
    const metersPerDegree = 111000;
    return (area * metersPerDegree * metersPerDegree) / 10000;
  };

  // Angle detection
  const detectAngle = (currentHeading: number, lastHeading: number): boolean => {
    const diff = Math.abs(currentHeading - lastHeading);
    const normalizedDiff = diff > 180 ? 360 - diff : diff;
    return normalizedDiff > 30 && normalizedDiff < 150;
  };

  // Polygon quality calculation
  const calculatePolygonQuality = useCallback((pts: Point[]): { score: number; warnings: string[]; averageAccuracy: number } => {
    if (pts.length < 3) {
      return { score: 0, warnings: ['Not enough points'], averageAccuracy: 0 };
    }

    const warnings: string[] = [];
    
    const totalDistance = pts.reduce((sum, p, i) => {
      if (i === 0) return 0;
      return sum + calculateDistance(pts[i-1], p);
    }, 0);
    
    const avgPointDistance = totalDistance / (pts.length - 1);
    if (avgPointDistance > 50) {
      warnings.push('Too few points - insufficient precision');
    }
    
    const avgAccuracy = pts.reduce((sum, p) => sum + (p.accuracy || 10), 0) / pts.length;
    
    if (avgAccuracy > 15) {
      warnings.push('Low GPS accuracy - move to an open area');
    }
    
    const anglePoints = pts.filter(p => p.isAngle).length;
    if (pts.length > 5 && anglePoints < 3) {
      warnings.push('Few angles detected - verify all corners were traced');
    }
    
    let score = 100;
    score -= Math.min(30, avgPointDistance);
    score -= Math.min(30, avgAccuracy);
    score -= Math.max(0, 20 - anglePoints * 5);
    
    return {
      score: Math.max(0, Math.min(100, score)),
      warnings,
      averageAccuracy: avgAccuracy
    };
  }, []);

  // Throttled add point
  const throttledAddPoint = useMemo(
    () => throttle((point: Point) => {
      setPoints(prev => {
        const newPoints = [...prev, point];
        
        if (newPoints.length > 10 && prev.length > 0) {
          const distanceToStart = calculateDistance(newPoints[0], point);
          if (distanceToStart < 5) {
            showToast('Close to starting point! Click "Finalize" to complete', 'success', 8000);
            playSound('complete');
            vibrate([200, 100, 200]);
          }
        }
        
        return newPoints;
      });
    }, 1000),
    [showToast, playSound, vibrate]
  );

  // Start instructions
  const handleStartClick = () => {
    setShowInstructionsModal(true);
  };

  // Start tracking function avec vérification de la précision
  const startTracking = () => {
    proceedToTracking();
  };

  const proceedToTracking = async () => {
    setShowInstructionsModal(false);
    const hasPermission = await requestGeolocationPermission();
    if (!hasPermission) return;

    setIsTracking(true);
    setPoints([]);
    
    let lastHeading: number | null = null;
    let positionCount = 0;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, heading: geoHeading, accuracy } = position.coords;
        
        // Vérifier si la position a une précision d'au moins 1 mètre
        if (checkPositionAccuracy(accuracy)) {
          // Mettre à jour la référence de position haute précision
          highAccuracyPositionRef.current = {
            lat: latitude,
            lng: longitude,
            accuracy: accuracy
          };
          
          const newPoint: Point = {
            lat: latitude,
            lng: longitude,
            timestamp: Date.now(),
            accuracy,
          };

          const currentHead = heading || geoHeading || 0;
          
          if (lastHeading !== null && detectAngle(currentHead, lastHeading)) {
            newPoint.isAngle = true;
            playSound('angle');
            vibrate(200);
            
            setTimeout(() => {
              showToast(
                'Corner detected! Take a photo?',
                'info',
                10000,
                'Take photo',
                () => fileInputRef.current?.click()
              );
            }, 100);
          } else {
            playSound('point');
            vibrate(50);
          }

          lastHeading = currentHead;
          setCurrentPosition([latitude, longitude]);
          setCurrentAccuracy(accuracy);
          
          // N'ajouter un point que si on a une position précise (<= 1m)
          if (positionCount % 2 === 0) { // Réduire la fréquence d'ajout pour éviter trop de points
            throttledAddPoint(newPoint);
          }
          positionCount++;
        } else {
          // Position pas assez précise, on ne l'ajoute pas mais on met à jour l'affichage
          setCurrentPosition([latitude, longitude]);
          setCurrentAccuracy(accuracy);
          showToast(`GPS signal not precise enough: ${accuracy.toFixed(1)}m (need ≤1m)`, 'warning', 3000);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        const errorCode = error.code as GeolocationErrorCode;
        showToast(GEOLOCATION_ERROR_MESSAGES[errorCode] || 'Unknown geolocation error', 'error', 10000, 'Retry', () => proceedToTracking());
        playSound('error');
      },
      {
        enableHighAccuracy: true, // Activation de la haute précision
        timeout: 10000,
        maximumAge: 0 // Toujours obtenir la position la plus récente
      }
    );

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleDeviceOrientation);
    }
  };

  const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
    if (event.alpha !== null) {
      setHeading(event.alpha);
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    window.removeEventListener('deviceorientation', handleDeviceOrientation);
    setIsTracking(false);
    
    if (points.length > 0) {
      setShowValidationModal(true);
    }
  };

  // Simulation mode (modification pour utiliser la haute précision)
  const startSimulation = () => {
    setSimulationModeActive(true);
    setIsTracking(true);
    setPoints([]);
    showToast('Simulation mode activated - Auto movement with high precision', 'warning');
    
    const centerLat = 9.145;
    const centerLng = 40.489;
    const radius = 0.002;
    
    const simulationPoints = [
      { lat: centerLat + radius, lng: centerLng },
      { lat: centerLat + radius * 0.5, lng: centerLng + radius },
      { lat: centerLat - radius * 0.5, lng: centerLng + radius },
      { lat: centerLat - radius, lng: centerLng },
      { lat: centerLat - radius * 0.5, lng: centerLng - radius },
      { lat: centerLat + radius * 0.5, lng: centerLng - radius },
      { lat: centerLat + radius, lng: centerLng },
    ];
    
    let currentPointIndex = 0;
    let stepsInCurrentSegment = 0;
    const stepsPerSegment = 20;
    
    const simulateStep = () => {
      if (currentPointIndex >= simulationPoints.length - 1) {
        stopSimulation();
        showToast('Simulation complete! Click "Finalize" to save', 'success');
        setShowValidationModal(true);
        return;
      }
      
      const startPoint = simulationPoints[currentPointIndex];
      const endPoint = simulationPoints[currentPointIndex + 1];
      
      const progress = stepsInCurrentSegment / stepsPerSegment;
      const currentLat = startPoint.lat + (endPoint.lat - startPoint.lat) * progress;
      const currentLng = startPoint.lng + (endPoint.lng - startPoint.lng) * progress;
      
      const newPoint: Point = {
        lat: currentLat,
        lng: currentLng,
        timestamp: Date.now(),
        accuracy: 0.5, // Simulation de haute précision (0.5m)
      };
      
      if (stepsInCurrentSegment === 0 && currentPointIndex > 0) {
        newPoint.isAngle = true;
        playSound('angle');
      } else {
        playSound('point');
      }
      
      setPoints(prev => [...prev, newPoint]);
      setCurrentPosition([currentLat, currentLng]);
      setCurrentAccuracy(0.5);
      
      const heading = Math.atan2(
        endPoint.lng - startPoint.lng,
        endPoint.lat - startPoint.lat
      ) * (180 / Math.PI);
      setHeading(heading);
      
      stepsInCurrentSegment++;
      if (stepsInCurrentSegment >= stepsPerSegment) {
        currentPointIndex++;
        stepsInCurrentSegment = 0;
      }
    };
    
    simulationIntervalRef.current = setInterval(simulateStep, 200);
  };

  const stopSimulation = () => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
    }
    setSimulationModeActive(false);
    setIsTracking(false);
  };

  // Photo handling
  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && points.length > 0) {
      if (!navigator.onLine) {
        queueOfflinePhoto(file, points[points.length - 1]);
        showToast('Photo saved locally - will sync later', 'warning');
      } else {
        const reader = new FileReader();
        reader.onloadend = () => {
          const updatedPoints = [...points];
          updatedPoints[updatedPoints.length - 1].photo = reader.result as string;
          setPoints(updatedPoints);
          showToast('Photo captured successfully', 'success');
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const queueOfflinePhoto = (file: File, point: Point) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const offlineQueue = JSON.parse(localStorage.getItem('offlinePhotoQueue') || '[]');
      offlineQueue.push({
        photo: reader.result,
        point,
        timestamp: Date.now()
      });
      localStorage.setItem('offlinePhotoQueue', JSON.stringify(offlineQueue));
    };
    reader.readAsDataURL(file);
  };

  const syncOfflinePhotos = useCallback(() => {
    const offlineQueue = JSON.parse(localStorage.getItem('offlinePhotoQueue') || '[]');
    if (offlineQueue.length === 0) return;

    showToast(`Syncing ${offlineQueue.length} photo(s)...`, 'info');
    
    const newPoints = [...points];
    offlineQueue.forEach((item: any) => {
      newPoints[newPoints.length - 1].photo = item.photo;
    });
    setPoints(newPoints);
    
    localStorage.removeItem('offlinePhotoQueue');
    showToast('Photos synced successfully', 'success');
  }, [points, showToast]);

  // Auto-save form draft
  useEffect(() => {
    if (autoSaveEnabled && Object.keys(formData).length > 0) {
      const timer = setTimeout(() => {
        localStorage.setItem('formDraft', JSON.stringify(formData));
        showToast('Draft saved', 'success', 2000);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [formData, autoSaveEnabled, showToast]);

  // Get user's geolocation on page load
  useEffect(() => {
    const getUserLocation = () => {
      if (!navigator.geolocation) {
        setLocationError('Geolocation is not supported by your browser');
        return;
      }

      setLocationLoading(true);
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          setUserLocation([latitude, longitude]);
          setUserLocationAccuracy(accuracy);
          setLocationLoading(false);
          showToast('Position located! You can start geofencing from your current location.', 'success', 3000);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocationLoading(false);
          const errorCode = error.code as GeolocationErrorCode;
          setLocationError(GEOLOCATION_ERROR_MESSAGES[errorCode] || 'Failed to get location');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    };

    getUserLocation();
  }, []);

  useEffect(() => {
    const draft = localStorage.getItem('formDraft');
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        setFormData(parsedDraft);
      } catch (e) {
        console.error('Error loading draft:', e);
      }
    }
  }, [showToast]);

  // Multi-photo capture
  const handleMultiPhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newPhotos: string[] = [];
      let processedCount = 0;

      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPhotos.push(reader.result as string);
          processedCount++;
          
          if (processedCount === files.length) {
            setEudrPhotos([...eudrPhotos, ...newPhotos]);
            showToast(`${files.length} photo(s) added`, 'success');
          }
        };
        reader.readAsDataURL(file);
      });
    }
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    const updated = [...eudrPhotos];
    updated.splice(index, 1);
    setEudrPhotos(updated);
    showToast('Photo removed', 'info');
  };

  // Save plot
  const savePlot = () => {
    const area = calculateArea(points);
    const quality = calculatePolygonQuality(points);
    
    const newPlot: PlotData = {
      id: Date.now().toString(),
      firstName: formData.firstName || '',
      lastName: formData.lastName || '',
      plotId: formData.plotId || '',
      faydaId: formData.faydaId || '',
      phone: formData.phone || '',
      locationName: formData.locationName || '',
      sizeHa: area,
      crop: formData.crop || '',
      variety: formData.variety || '',
      status: (formData.status as PlotStatus) || 'preparation',
      questionnaire: formData.questionnaire as any,
      points: points,
      photos: eudrPhotos,
      eudrQuestionnaire: eudrQuestionnaire,
      createdAt: new Date().toISOString(),
      quality,
    };

    setSavedPlots(prev => [...prev, newPlot]);
    setSelectedPlot(newPlot);
    setShowCompletionModal(false);
    setPoints([]);
    setEudrPhotos([]);
    setFormStep(0);
    setEudrQuestionnaire(getDefaultEUDRQuestionnaire());
    localStorage.removeItem('formDraft');
    
    if (quality.warnings.length > 0) {
      showToast(
        'Plot saved with warnings: ' + quality.warnings.join(', '),
        'warning',
        8000
      );
    } else {
      showToast('Plot saved successfully!', 'success');
    }
    playSound('complete');
    vibrate([200, 100, 200]);
  };

  // Re-geofencing with admin check
  const handleReGeofence = () => {
    setShowLoginModal(true);
  };

  const confirmReGeofence = () => {
    if (adminPassword !== 'admin') {
      showToast('Invalid password - Access denied', 'error');
      return;
    }
    
    setShowLoginModal(false);
    setAdminPassword('');
    setPoints([]);
    setSelectedPlot(null);
    startTracking();
    showToast('New geofencing started', 'success');
  };

  // Print functionality
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !selectedPlot) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Plot ${selectedPlot.plotId}</title>
        <style>
          @page { size: A4 landscape; margin: 10mm; }
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #2E7D32; padding-bottom: 10px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
          .section { background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 15px; }
          .section h3 { color: #2E7D32; margin-top: 0; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
          .field { margin: 8px 0; display: flex; justify-content: space-between; }
          .label { font-weight: bold; color: #555; }
          .value { color: #000; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
          th { background-color: #2E7D32; color: white; }
          .coordinates { font-family: monospace; font-size: 11px; }
          .quality-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          .quality-high { background: #22c55e; color: white; }
          .quality-medium { background: #f59e0b; color: white; }
          .quality-low { background: #ef4444; color: white; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🌾 GEOFENCING REPORT - AGROSPACE ERP</h1>
          <h2>Plot: ${selectedPlot.locationName} (ID: ${selectedPlot.plotId})</h2>
          ${selectedPlot.quality ? `
            <div class="quality-badge ${
              selectedPlot.quality.score >= 80 ? 'quality-high' : 
              selectedPlot.quality.score >= 50 ? 'quality-medium' : 'quality-low'
            }">
              Trace Quality: ${Math.round(selectedPlot.quality.score)}/100
            </div>
          ` : ''}
        </div>
        
        <div class="grid">
          <div class="section">
            <h3>👤 Owner Information</h3>
            <div class="field"><span class="label">First Name:</span> <span class="value">${selectedPlot.firstName}</span></div>
            <div class="field"><span class="label">Last Name:</span> <span class="value">${selectedPlot.lastName}</span></div>
            <div class="field"><span class="label">Phone:</span> <span class="value">${selectedPlot.phone}</span></div>
            <div class="field"><span class="label">FAYDA ID:</span> <span class="value">${selectedPlot.faydaId}</span></div>
          </div>
          
          <div class="section">
            <h3>🌱 Crop Information</h3>
            <div class="field"><span class="label">Crop:</span> <span class="value">${selectedPlot.crop}</span></div>
            <div class="field"><span class="label">Variety:</span> <span class="value">${selectedPlot.variety}</span></div>
            <div class="field"><span class="label">Area:</span> <span class="value">${selectedPlot.sizeHa.toFixed(2)} ha</span></div>
          </div>
        </div>
        
        <div class="section">
          <h3>🗺️ GPS Coordinates</h3>
          <table>
            <tr><th>Point</th><th>Latitude</th><th>Longitude</th><th>Accuracy</th><th>Timestamp</th></tr>
            ${selectedPlot.points.map((p, i) => `
              <tr>
                <td>${i + 1}${p.isAngle ? ' (Corner)' : ''}</td>
                <td class="coordinates">${p.lat.toFixed(6)}</td>
                <td class="coordinates">${p.lng.toFixed(6)}</td>
                <td>${p.accuracy ? p.accuracy.toFixed(1) + 'm' : 'N/A'}</td>
                <td>${new Date(p.timestamp).toLocaleTimeString()}</td>
              </tr>
            `).join('')}
          </table>
        </div>
        
        <script>
          window.onload = () => { setTimeout(() => window.print(), 500); };
        </script>
      </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  // Map components
  const MapCenterHandler = () => {
    const map = useMap();
    useEffect(() => {
      mapRef.current = map;
      if (currentPosition && isTracking) {
        map.setView(currentPosition, 18);
      }
    }, [currentPosition, map]);
    return null;
  };

  const ZoomControls = () => {
    const map = useMap();
    return null;
  };

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.zoomOut();
    }
  };

  // Center map on user's location
  const handleLocateUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.setView(userLocation, 18);
      showToast('Centered on your location', 'info', 2000);
    } else if (!locationError) {
      // Retry getting location
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          setUserLocation([latitude, longitude]);
          setUserLocationAccuracy(accuracy);
          setLocationLoading(false);
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 18);
          }
          showToast('Position updated!', 'success', 2000);
        },
        (error) => {
          setLocationLoading(false);
          showToast('Could not get location. Please enable GPS.', 'error');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  };

  const MapClickHandler = () => {
    useMapEvents({
      click(e) {
        if (isTracking) {
          const newPoint: Point = {
            lat: e.latlng.lat,
            lng: e.latlng.lng,
            timestamp: Date.now(),
          };
          setPoints(prev => [...prev, newPoint]);
          playSound('point');
          vibrate(50);
          showToast('Manual point added', 'success', 2000);
        }
      },
    });
    return null;
  };

  // Questionnaire update
  const updateQuestionnaire = (category: keyof PlotData['questionnaire'], field: string, value: boolean) => {
    const currentCat = formData.questionnaire?.[category] || {};
    setFormData(prev => ({
      ...prev,
      questionnaire: {
        plantHealth: prev.questionnaire?.plantHealth || {},
        threats: prev.questionnaire?.threats || {},
        waterSoil: prev.questionnaire?.waterSoil || {},
        maintenance: prev.questionnaire?.maintenance || {},
        infrastructure: prev.questionnaire?.infrastructure || {},
        [category]: {
          ...currentCat,
          [field]: value
        }
      }
    }));
  };

  // Edit handling
  const handleEdit = () => {
    setIsEditing(true);
    setShowEditModal(true);
    if (selectedPlot) {
      setFormData(selectedPlot);
    }
  };

  const saveEdit = () => {
    if (selectedPlot) {
      const updatedPlot = { ...selectedPlot, ...formData };
      setSavedPlots(prev => prev.map(p => p.id === selectedPlot.id ? updatedPlot : p));
      setSelectedPlot(updatedPlot);
      setIsEditing(false);
      setShowEditModal(false);
      showToast('Changes saved!', 'success');
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Map tile URL based on type
  const getTileUrl = () => {
    return mapType === 'satellite' 
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
  };

  const getTileAttribution = () => {
    return mapType === 'satellite'
      ? '&copy; Esri'
      : '&copy; OpenStreetMap &copy; CARTO';
  };

  return (
    <div style={styles.container}>
      {/* Toasts */}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          {...toast.props}
          onClose={() => closeToast(toast.id)}
        />
      ))}

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        capture="environment"
        multiple
        onChange={handleMultiPhotoCapture}
      />

      {/* Floating Header */}
      <header style={styles.header}>
        <div style={styles.logoSection}>
          <div style={styles.logo}>
            <MapPin size={24} color="white" />
          </div>
          <div>
            <h1 style={styles.title}>Agrospace Geofencing</h1>
            <p style={styles.subtitle}>Smart Parcel Delineation System</p>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Connection status */}
          {!navigator.onLine && (
            <div style={{ 
              padding: '8px 16px', 
              background: 'rgba(254, 243, 199, 0.9)', 
              borderRadius: '50px', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              border: '1px solid rgba(245, 158, 11, 0.3)'
            }}>
              <WifiOff size={16} color="#f59e0b" />
              <span style={{ fontSize: '13px', color: '#92400e', fontWeight: 600 }}>Offline</span>
            </div>
          )}
          
          {/* Library button - sans fond blanc */}
          <button
            onClick={() => setShowLibraryModal(true)}
            style={{
              ...styles.glassButton,
              padding: '10px 20px',
              background: 'rgba(255, 255, 255, 0.3)',
            }}
          >
            <Library size={18} />
            <span>Library ({savedPlots.length})</span>
          </button>

          {/* Settings */}
          <div style={styles.settingsBar}>
            {!navigator.onLine && (
              <button
                onClick={syncOfflinePhotos}
                style={{ ...styles.settingButton, color: '#64748b' }}
                title="Sync Photos"
              >
                <Upload size={18} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Full Screen Map */}
      <main style={styles.mainContainer}>
        <div style={styles.mapContainer}>
          <MapContainer
            center={userLocation || [9.145, 40.489]}
            zoom={userLocation ? 18 : 6}
            zoomControl={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution={getTileAttribution()}
              url={getTileUrl()}
            />
            <MapCenterHandler />
            <MapClickHandler />
            <ZoomControls />
            
            {points.length > 0 && (
              <>
                <Polyline 
                  positions={points.map(p => [p.lat, p.lng])} 
                  color="#10B981" 
                  weight={4}
                  dashArray={isTracking ? "10, 10" : undefined}
                />
                {points.length > 2 && !isTracking && (
                  <Polygon 
                    positions={points.map(p => [p.lat, p.lng])}
                    pathOptions={{ 
                      color: getCropColor(formData.crop || 'Default'),
                      fillColor: getCropColor(formData.crop || 'Default'),
                      fillOpacity: 0.3,
                      weight: 2
                    }}
                  />
                )}
                {points.map((point, idx) => (
                  <Marker 
                    key={idx} 
                    position={[point.lat, point.lng]}
                    icon={L.divIcon({
                      className: 'custom-marker',
                      html: `<div style="width: 28px; height: 28px; border-radius: 50%; ${point.isAngle ? 'background: #f97316; border: 3px solid white;' : 'background: #10b981;'} box-shadow: 0 4px 12px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">${idx + 1}</div>`,
                      iconSize: [28, 28],
                      iconAnchor: [14, 14],
                    })}
                  />
                ))}
              </>
            )}
            
            {currentPosition && isTracking && (
              <>
                {currentAccuracy && (
                  <Circle
                    center={currentPosition}
                    radius={currentAccuracy}
                    pathOptions={{ color: currentAccuracy <= 1 ? '#10b981' : '#f59e0b', fillColor: currentAccuracy <= 1 ? '#10b981' : '#f59e0b', fillOpacity: 0.1 }}
                  />
                )}
                <Marker 
                  position={currentPosition}
                  icon={L.divIcon({
                    className: 'current-position',
                    html: `<div style="width: 28px; height: 28px; background: ${currentAccuracy && currentAccuracy <= 1 ? '#10b981' : '#f59e0b'}; border-radius: 50%; border: 4px solid white; box-shadow: 0 4px 16px rgba(0,0,0,0.3); animation: pulse 2s infinite;"></div>`,
                    iconSize: [28, 28],
                    iconAnchor: [14, 14],
                  })}
                />
              </>
            )}

            {/* User initial position marker - shown when not tracking */}
            {userLocation && !isTracking && (
              <>
                {userLocationAccuracy && (
                  <Circle
                    center={userLocation}
                    radius={userLocationAccuracy}
                    pathOptions={{ color: userLocationAccuracy <= 1 ? '#10b981' : '#f59e0b', fillColor: userLocationAccuracy <= 1 ? '#10b981' : '#f59e0b', fillOpacity: 0.15 }}
                  />
                )}
                <Marker 
                  position={userLocation}
                  icon={L.divIcon({
                    className: 'user-position',
                    html: `<div style="width: 32px; height: 32px; background: #3b82f6; border-radius: 50%; border: 4px solid white; box-shadow: 0 4px 16px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M12 2v4M12 18v4M2 12h4M18 12h4"></path>
                      </svg>
                    </div>`,
                    iconSize: [32, 32],
                    iconAnchor: [16, 16],
                  })}
                />
              </>
            )}
          </MapContainer>
          
          {/* Nouveaux boutons de zoom en haut à gauche */}
          <div style={styles.zoomControlsTopLeft}>
            <button
              onClick={handleLocateUser}
              style={{
                ...styles.zoomButton,
                background: userLocation ? 'rgba(59, 130, 246, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                color: userLocation ? 'white' : '#1e293b',
              }}
              title={locationLoading ? 'Getting location...' : userLocation ? 'My Location' : 'Enable Location'}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <RefreshCw size={20} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
              ) : (
                <Navigation size={20} />
              )}
            </button>
            <button
              onClick={handleZoomIn}
              style={styles.zoomButton}
              title="Zoom In"
            >
              +
            </button>
            <button
              onClick={handleZoomOut}
              style={styles.zoomButton}
              title="Zoom Out"
            >
              -
            </button>
          </div>
          
          {/* Quality Indicator */}
          {points.length > 2 && !isTracking && (
            <div style={styles.qualityIndicator}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                <span style={{ fontWeight: 600, color: '#475569' }}>Trace Quality</span>
                <span style={{ 
                  fontWeight: 700,
                  fontSize: '18px',
                  color: calculatePolygonQuality(points).score >= 80 ? '#22c55e' : 
                         calculatePolygonQuality(points).score >= 50 ? '#f59e0b' : '#ef4444'
                }}>
                  {Math.round(calculatePolygonQuality(points).score)}%
                </span>
              </div>
              <div style={styles.progressBar}>
                <div style={{ 
                  ...styles.progressFill, 
                  width: `${calculatePolygonQuality(points).score}%`,
                  background: calculatePolygonQuality(points).score >= 80 ? '#22c55e' : 
                             calculatePolygonQuality(points).score >= 50 ? '#f59e0b' : '#ef4444'
                }} />
              </div>
            </div>
          )}
          
          {/* Stats Overlay - sans les boutons de zoom */}
          <div style={styles.statsOverlay}>
            {/* Location Status */}
            <div style={{ 
              marginBottom: '16px', 
              padding: '10px 12px', 
              borderRadius: '10px',
              background: userLocation ? 'rgba(16, 185, 129, 0.1)' : locationError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              border: `1px solid ${userLocation ? '#10b981' : locationError ? '#ef4444' : '#f59e0b'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: userLocation ? '#10b981' : locationError ? '#ef4444' : '#f59e0b',
                }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: userLocation ? '#059669' : locationError ? '#dc2626' : '#b45309' }}>
                  {locationLoading ? 'Locating...' : userLocation ? 'Location enabled' : locationError ? 'Location unavailable' : 'Waiting for location...'}
                </span>
              </div>
              {userLocation && (
                <p style={{ fontSize: '10px', color: '#64748b', margin: '4px 0 0 16px' }}>
                  Accuracy: {userLocationAccuracy?.toFixed(1)}m
                </p>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '14px' }}>
              <div>
                <p style={{ color: '#64748b', margin: '0 0 4px 0', fontSize: '13px' }}>Points</p>
                <p style={{ fontSize: '28px', fontWeight: 700, margin: 0, color: '#1e293b' }}>{points.length}</p>
              </div>
              <div>
                <p style={{ color: '#64748b', margin: '0 0 4px 0', fontSize: '13px' }}>Area</p>
                <p style={{ fontSize: '28px', fontWeight: 700, margin: 0, color: '#10b981' }}>
                  {calculateArea(points).toFixed(2)} ha
                </p>
              </div>
              {currentAccuracy && (
                <div style={{ gridColumn: 'span 2' }}>
                  <p style={{ color: '#64748b', margin: 0, fontSize: '12px' }}>
                    GPS Accuracy: {currentAccuracy.toFixed(1)}m {currentAccuracy <= 1 ? '✓' : '(need ≤1m for precise tracking)'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Map Type Toggle */}
          <button
            onClick={() => setMapType(mapType === 'street' ? 'satellite' : 'street')}
            style={styles.mapTypeButton}
            title={mapType === 'street' ? 'Switch to Satellite' : 'Switch to Street'}
          >
            <Layers size={24} color="#475569" />
          </button>
        </div>
      </main>

      {/* Floating Controls */}
      <div style={styles.floatingControls}>
        {!isTracking && !isSimulationMode && points.length === 0 && (
          <button
            onClick={handleStartClick}
            style={{ ...styles.glassButton, ...styles.primaryButton, padding: '14px 32px', background: 'rgba(16, 185, 129, 0.63)' }} // Transparence augmentée de 30%
          >
            <Play size={20} />
            <span>Start Geofencing</span>
          </button>
        )}
        
        {!isTracking && !isSimulationMode && points.length === 0 && (
          <button
            onClick={startSimulation}
            style={{ ...styles.glassButton, ...styles.simulationButton }}
          >
            <Navigation size={18} />
            <span>Simulation</span>
          </button>
        )}

        {(isTracking || isSimulationMode) && (
          <button
            onClick={isSimulationMode ? stopSimulation : stopTracking}
            style={{ ...styles.glassButton, ...styles.dangerButton, padding: '14px 32px' }}
          >
            <Square size={18} />
            <span>{isSimulationMode ? 'Stop Simulation' : 'Stop'}</span>
          </button>
        )}

        {points.length > 0 && !isTracking && !isSimulationMode && (
          <>
            <button
              onClick={() => setShowValidationModal(true)}
              style={{ ...styles.glassButton, ...styles.primaryButton, padding: '14px 32px' }}
            >
              <Check size={20} />
              <span>Finalize</span>
            </button>
            
            <button
              onClick={handleReGeofence}
              style={{ ...styles.glassButton, ...styles.secondaryButton }}
            >
              <RotateCcw size={18} />
              <span>Redo</span>
            </button>
          </>
        )}
      </div>

      {/* Instructions Modal */}
      {showInstructionsModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.glassModal, ...styles.instructionModal}}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <Info size={28} color="#10b981" />
                How to Delineate Your Plot
              </h2>
              <button onClick={() => setShowInstructionsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.instructionStep}>
                <span style={styles.instructionNumber}>1</span>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>Start Tracking</h4>
                  <p style={{ margin: 0, color: '#64748b', lineHeight: 1.5 }}>Click "Start" and walk along your plot boundary. Keep your phone horizontal for best GPS accuracy.</p>
                </div>
              </div>
              
              <div style={styles.instructionStep}>
                <span style={styles.instructionNumber}>2</span>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>Automatic Corner Detection</h4>
                  <p style={{ margin: 0, color: '#64748b', lineHeight: 1.5 }}>The app automatically detects corners when you change direction. Take photos at each corner if needed.</p>
                </div>
              </div>
              
              <div style={styles.instructionStep}>
                <span style={styles.instructionNumber}>3</span>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>Complete the Loop</h4>
                  <p style={{ margin: 0, color: '#64748b', lineHeight: 1.5 }}>Walk back to your starting point. The app will notify you when you're close to closing the polygon.</p>
                </div>
              </div>
              
              <div style={styles.instructionStep}>
                <span style={styles.instructionNumber}>4</span>
                <div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>Fill the Form</h4>
                  <p style={{ margin: 0, color: '#64748b', lineHeight: 1.5 }}>Complete the plot information, crop details, and EUDR compliance questionnaire to save your parcel.</p>
                </div>
              </div>

              <div style={{ 
                marginTop: '24px', 
                padding: '16px', 
                background: 'rgba(254, 243, 199, 0.5)', 
                borderRadius: '12px',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                display: 'flex',
                gap: '12px',
                alignItems: 'center'
              }}>
                <Smartphone size={24} color="#f59e0b" />
                <p style={{ margin: 0, color: '#92400e', fontSize: '14px' }}>
                  <strong>Tip:</strong> Keep your phone horizontal and away from your body for optimal GPS precision.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={() => setShowInstructionsModal(false)}
                  style={{ ...styles.glassButton, ...styles.secondaryButton, flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  onClick={proceedToTracking}
                  style={{ ...styles.glassButton, ...styles.primaryButton, flex: 1 }}
                >
                  <Play size={18} />
                  Start GPS Tracking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Validation Modal */}
      {showValidationModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.glassModal, maxWidth: '500px'}}>
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <div style={{ 
                width: '80px', 
                height: '80px', 
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 20px',
                boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)'
              }}>
                <CheckCircle2 size={40} color="white" />
              </div>
              
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>
                Delineation Complete!
              </h2>
              
              <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: 1.6 }}>
                You have successfully traced your plot boundary. 
                Area: <strong style={{ color: '#10b981' }}>{calculateArea(points).toFixed(2)} ha</strong> • 
                Points: <strong>{points.length}</strong>
              </p>

              {calculatePolygonQuality(points).warnings.length > 0 && (
                <div style={{ 
                  padding: '16px', 
                  background: 'rgba(254, 243, 199, 0.5)', 
                  borderRadius: '12px', 
                  marginBottom: '24px',
                  textAlign: 'left'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <AlertTriangle size={20} color="#f59e0b" />
                    <span style={{ fontWeight: 600, color: '#92400e' }}>Quality Warnings</span>
                  </div>
                  {calculatePolygonQuality(points).warnings.map((w, i) => (
                    <p key={i} style={{ margin: '4px 0', color: '#92400e', fontSize: '13px' }}>• {w}</p>
                  ))}
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => {
                    setShowValidationModal(false);
                    setPoints([]);
                  }}
                  style={{ ...styles.glassButton, ...styles.secondaryButton, flex: 1 }}
                >
                  <RotateCcw size={18} />
                  Redo
                </button>
                <button
                  onClick={() => {
                    setShowValidationModal(false);
                    setShowCompletionModal(true);
                  }}
                  style={{ ...styles.glassButton, ...styles.primaryButton, flex: 1 }}
                >
                  <Check size={18} />
                  Confirm & Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Completion Modal - Multi-step Form */}
      {showCompletionModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.glassModal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <CheckCircle2 size={28} color="#10b981" />
                Complete Plot Information
              </h2>
              <button onClick={() => setShowCompletionModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>

            <div style={styles.modalBody}>
              {/* Step Indicator */}
              <div style={styles.stepIndicator}>
                {formSteps.map((step, index) => (
                  <div
                    key={step}
                    style={{
                      ...styles.step,
                      ...(formStep === index ? styles.stepActive : {}),
                      ...(formStep > index ? styles.stepCompleted : {})
                    }}
                  >
                    {formStep > index ? <Check size={14} style={{ marginRight: '4px' }} /> : null}
                    {step}
                  </div>
                ))}
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <button
                  onClick={() => setFormStep(Math.max(0, formStep - 1))}
                  disabled={formStep === 0}
                  style={{ 
                    ...styles.glassButton, 
                    ...styles.secondaryButton, 
                    opacity: formStep === 0 ? 0.5 : 1,
                    padding: '10px 20px'
                  }}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <button
                  onClick={() => setFormStep(Math.min(formSteps.length - 1, formStep + 1))}
                  disabled={formStep === formSteps.length - 1}
                  style={{ 
                    ...styles.glassButton, 
                    ...styles.secondaryButton, 
                    opacity: formStep === formSteps.length - 1 ? 0.5 : 1,
                    padding: '10px 20px'
                  }}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Step 1: Information */}
              {formStep === 0 && (
                <div style={styles.formGrid}>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>First Name *</label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={e => setFormData({...formData, firstName: e.target.value})}
                      style={styles.input}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Last Name *</label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={e => setFormData({...formData, lastName: e.target.value})}
                      style={styles.input}
                      placeholder="Enter last name"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Plot ID</label>
                    <input
                      type="text"
                      value={formData.plotId}
                      onChange={e => setFormData({...formData, plotId: e.target.value})}
                      style={styles.input}
                      placeholder="Plot identification"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>FAYDA ID</label>
                    <input
                      type="text"
                      value={formData.faydaId}
                      onChange={e => setFormData({...formData, faydaId: e.target.value})}
                      style={styles.input}
                      placeholder="FAYDA identification"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Phone *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      style={styles.input}
                      placeholder="+251..."
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Location Name *</label>
                    <input
                      type="text"
                      value={formData.locationName}
                      onChange={e => setFormData({...formData, locationName: e.target.value})}
                      style={styles.input}
                      placeholder="Village, Zone"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Crop */}
              {formStep === 1 && (
                <>
                  <div style={{ 
                    padding: '20px', 
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)', 
                    border: '1px solid rgba(16, 185, 129, 0.3)', 
                    borderRadius: '16px', 
                    marginBottom: '24px' 
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#059669', fontWeight: 600 }}>Calculated Area</span>
                      <span style={{ fontSize: '32px', fontWeight: 700, color: '#10b981' }}>
                        {calculateArea(points).toFixed(2)} ha
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Crop *</label>
                      <select
                        value={formData.crop}
                        onChange={e => setFormData({...formData, crop: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select crop...</option>
                        {ETHIOPIAN_CROPS.map(crop => (
                          <option key={crop} value={crop}>{crop}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Variety</label>
                      <input
                        type="text"
                        value={formData.variety}
                        onChange={e => setFormData({...formData, variety: e.target.value})}
                        style={styles.input}
                        placeholder="Variety name"
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '12px', display: 'block' }}>Status *</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                      {PLOT_STATUSES.map(status => (
                        <button
                          key={status.value}
                          onClick={() => setFormData({...formData, status: status.value as any})}
                          style={{
                            padding: '14px',
                            borderRadius: '12px',
                            border: formData.status === status.value ? 'none' : '1px solid #cbd5e1',
                            background: formData.status === status.value ? status.color : 'white',
                            color: 'white',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: formData.status === status.value ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
                          }}
                        >
                          {status.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Step 3: Questionnaire */}
              {formStep === 2 && (
                <div>
                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>
                      <Leaf size={20} color="#10b981" />
                      Plant Health
                    </h4>
                    <div style={styles.checkboxGrid}>
                      {['Leaves are green', 'Plants are uniform', 'Leaves are firm', 'Flowers are visible'].map((label) => (
                        <label key={label} style={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={formData.questionnaire?.plantHealth?.[label.replace(/\s/g, '')] || false}
                            onChange={e => updateQuestionnaire('plantHealth', label.replace(/\s/g, ''), e.target.checked)}
                            style={{ marginTop: '2px', width: '18px', height: '18px', accentColor: '#10b981' }}
                          />
                          <span style={{ fontSize: '14px', color: '#475569' }}>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>
                      <AlertTriangle size={20} color="#ef4444" />
                      Threats
                    </h4>
                    <div style={styles.checkboxGrid}>
                      {['Holes in leaves', 'Spots or powder', 'Spider webs', 'Plants eaten'].map((label) => (
                        <label key={label} style={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={formData.questionnaire?.threats?.[label.replace(/\s/g, '')] || false}
                            onChange={e => updateQuestionnaire('threats', label.replace(/\s/g, ''), e.target.checked)}
                            style={{ marginTop: '2px', width: '18px', height: '18px', accentColor: '#ef4444' }}
                          />
                          <span style={{ fontSize: '14px', color: '#475569' }}>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>
                      <div style={{ color: '#3b82f6' }}>💧</div>
                      Water & Soil
                    </h4>
                    <div style={styles.checkboxGrid}>
                      {['Soil moisture at 5cm', 'Soil is dark', 'Cracks in soil', 'Water pooling'].map((label) => (
                        <label key={label} style={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={formData.questionnaire?.waterSoil?.[label.replace(/\s/g, '')] || false}
                            onChange={e => updateQuestionnaire('waterSoil', label.replace(/\s/g, ''), e.target.checked)}
                            style={{ marginTop: '2px', width: '18px', height: '18px', accentColor: '#3b82f6' }}
                          />
                          <span style={{ fontSize: '14px', color: '#475569' }}>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: EUDR */}
              {formStep === 3 && (
                <div>
                  <div style={{ 
                    padding: '16px', 
                    background: 'rgba(245, 158, 11, 0.1)', 
                    borderRadius: '12px', 
                    marginBottom: '24px',
                    border: '1px solid rgba(245, 158, 11, 0.3)'
                  }}>
                    <h4 style={{ margin: '0 0 8px 0', color: '#92400e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Leaf size={20} />
                      EUDR Compliance (EU Deforestation Regulation)
                    </h4>
                    <p style={{ margin: 0, color: '#92400e', fontSize: '13px' }}>
                      Required for coffee, cocoa, soy, palm oil, rubber, beef, and wood products exported to the EU.
                    </p>
                  </div>

                  <div style={{ ...styles.section, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2019 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2019}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2019: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2020 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2020}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2020: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2021 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2021}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2021: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2022 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2022}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2022: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2023 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2023}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2023: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Land Use 2024 *</label>
                      <select
                        value={eudrQuestionnaire.landUse2024}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2024: e.target.value})}
                        style={styles.select}
                      >
                        <option value="">Select...</option>
                        <option value="agricultural">Agricultural</option>
                        <option value="forest">Forest</option>
                        <option value="grassland">Grassland</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div style={styles.section}>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px', 
                      padding: '16px', 
                      background: 'rgba(241, 245, 249, 0.6)', 
                      borderRadius: '12px',
                      cursor: 'pointer',
                      border: '1px solid rgba(203, 213, 225, 0.5)'
                    }}>
                      <input 
                        type="checkbox" 
                        checked={eudrQuestionnaire.noDeforestation}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, noDeforestation: e.target.checked})}
                        style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                      />
                      <span style={{ color: '#1e293b', fontSize: '14px' }}>
                        I certify that no deforestation has occurred on this land since December 31, 2020
                      </span>
                    </label>
                  </div>

                  <div style={styles.section}>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px', 
                      padding: '16px', 
                      background: 'rgba(241, 245, 249, 0.6)', 
                      borderRadius: '12px',
                      cursor: 'pointer',
                      border: '1px solid rgba(203, 213, 225, 0.5)'
                    }}>
                      <input 
                        type="checkbox" 
                        checked={eudrQuestionnaire.communityConsentObtained}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, communityConsentObtained: e.target.checked})}
                        style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                      />
                      <span style={{ color: '#1e293b', fontSize: '14px' }}>
                        Community consent has been obtained for this land use
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Step 5: Photos */}
              {formStep === 4 && (
                <div>
                  <h4 style={styles.sectionTitle}>
                    <Camera size={20} color="#10b981" />
                    Additional Photos
                  </h4>
                  <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
                    Take multiple photos of the plot showing current land use, boundaries, and relevant features.
                  </p>
                  
                  {eudrPhotos.length > 0 && (
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(4, 1fr)', 
                      gap: '12px', 
                      marginBottom: '20px' 
                    }}>
                      {eudrPhotos.map((photo, index) => (
                        <div key={index} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', aspectRatio: '1' }}>
                          <img 
                            src={photo} 
                            alt={`Plot photo ${index + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <button
                            onClick={() => removePhoto(index)}
                            style={{
                              position: 'absolute',
                              top: '6px',
                              right: '6px',
                              background: 'rgba(220, 38, 38, 0.9)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '50%',
                              width: '28px',
                              height: '28px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '16px',
                              fontWeight: 'bold'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    style={{ 
                      border: eudrPhotos.length > 0 ? '2px dashed #cbd5e1' : '2px dashed #10b981', 
                      borderRadius: '16px', 
                      padding: '40px', 
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      background: eudrPhotos.length > 0 ? 'rgba(241, 245, 249, 0.5)' : 'rgba(16, 185, 129, 0.05)'
                    }}
                  >
                    <Camera size={48} color={eudrPhotos.length > 0 ? '#94a3b8' : '#10b981'} style={{ marginBottom: '12px' }} />
                    <p style={{ color: eudrPhotos.length > 0 ? '#64748b' : '#059669', fontSize: '16px', fontWeight: 600, margin: '0 0 4px 0' }}>
                      {eudrPhotos.length > 0 ? 'Add more photos' : 'Click to take photos'}
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
                      {eudrPhotos.length} photo{eudrPhotos.length !== 1 ? 's' : ''} • JPG, PNG max 10MB
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={styles.actionButtons}>
                <button
                  onClick={() => setShowCompletionModal(false)}
                  style={{ ...styles.glassButton, ...styles.secondaryButton, flex: 1, padding: '16px' }}
                >
                  Cancel
                </button>
                {formStep === formSteps.length - 1 && (
                  <button
                    onClick={savePlot}
                    style={{ ...styles.glassButton, ...styles.primaryButton, flex: 1, padding: '16px' }}
                  >
                    <Save size={20} />
                    Save Plot
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Library Modal */}
      {showLibraryModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.glassModal, maxWidth: '1000px'}}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <Library size={28} color="#10b981" />
                Plot Library ({savedPlots.length} plots)
              </h2>
              <button onClick={() => setShowLibraryModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <div style={{ padding: '24px' }}>
              {savedPlots.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Library size={64} color="#cbd5e1" style={{ marginBottom: '16px' }} />
                  <h3 style={{ color: '#64748b', marginBottom: '8px' }}>No plots saved yet</h3>
                  <p style={{ color: '#94a3b8' }}>Start geofencing to add your first plot</p>
                </div>
              ) : (
                <div style={styles.libraryGrid}>
                  {savedPlots.map(plot => (
                    <div 
                      key={plot.id}
                      onClick={() => {
                        setSelectedPlot(plot);
                        setShowLibraryModal(false);
                      }}
                      style={{
                        ...styles.plotCard,
                        ...(selectedPlot?.id === plot.id ? styles.plotCardSelected : {})
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <h4 style={{ margin: '0 0 4px 0', color: '#1e293b', fontSize: '18px' }}>{plot.locationName}</h4>
                          <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>ID: {plot.plotId || 'N/A'}</p>
                        </div>
                        {plot.quality && (
                          <div style={{ 
                            padding: '6px 12px', 
                            borderRadius: '20px', 
                            fontSize: '12px', 
                            fontWeight: 700,
                            background: plot.quality.score >= 80 ? 'rgba(34, 197, 94, 0.1)' : 
                                       plot.quality.score >= 50 ? 'rgba(245, 158, 11, 0.1)' : 
                                       'rgba(239, 68, 68, 0.1)',
                            color: plot.quality.score >= 80 ? '#16a34a' : 
                                   plot.quality.score >= 50 ? '#d97706' : 
                                   '#dc2626'
                          }}>
                            {Math.round(plot.quality.score)}%
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                        <div>
                          <p style={{ margin: '0 0 4px 0', color: '#94a3b8', fontSize: '12px' }}>Crop</p>
                          <p style={{ margin: 0, color: '#1e293b', fontWeight: 600 }}>{plot.crop || 'N/A'}</p>
                        </div>
                        <div>
                          <p style={{ margin: '0 0 4px 0', color: '#94a3b8', fontSize: '12px' }}>Area</p>
                          <p style={{ margin: 0, color: '#10b981', fontWeight: 700 }}>{plot.sizeHa.toFixed(2)} ha</p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPlot(plot);
                            setShowLibraryModal(false);
                            handleEdit();
                          }}
                          style={{ 
                            flex: 1, 
                            padding: '10px', 
                            borderRadius: '8px', 
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            color: '#475569'
                          }}
                        >
                          <Edit3 size={16} />
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPlot(plot);
                            handlePrint();
                          }}
                          style={{ 
                            flex: 1, 
                            padding: '10px', 
                            borderRadius: '8px', 
                            border: '1px solid #e2e8f0',
                            background: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            color: '#475569'
                          }}
                        >
                          <Printer size={16} />
                          Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.glassModal, maxWidth: '400px'}}>
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ 
                width: '64px', 
                height: '64px', 
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 20px',
                boxShadow: '0 8px 24px rgba(245, 158, 11, 0.3)'
              }}>
                <Lock size={32} color="white" />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Admin Authentication</h3>
              <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>
                Enter password to redo geofencing for this plot.
              </p>
              
              <input
                type="password"
                value={adminPassword}
                onChange={e => setAdminPassword(e.target.value)}
                placeholder="Enter password"
                style={{ ...styles.input, marginBottom: '20px', textAlign: 'center' }}
              />
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setAdminPassword('');
                  }}
                  style={{ ...styles.glassButton, ...styles.secondaryButton, flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmReGeofence}
                  style={{ ...styles.glassButton, background: '#f59e0b', color: 'white', flex: 1, fontWeight: 700 }}
                >
                  <Lock size={18} />
                  Unlock
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedPlot && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.glassModal, maxWidth: '600px'}}>
            <div style={styles.modalHeader}>
              <h2 style={{ ...styles.modalTitle, fontSize: '20px' }}>
                <Edit3 size={24} color="#10b981" />
                Edit Plot
              </h2>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                    style={styles.input}
                  />
                </div>
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  style={styles.input}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Crop</label>
                  <select
                    value={formData.crop}
                    onChange={e => setFormData({...formData, crop: e.target.value})}
                    style={styles.select}
                  >
                    {ETHIOPIAN_CROPS.map(crop => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Variety</label>
                  <input
                    type="text"
                    value={formData.variety}
                    onChange={e => setFormData({...formData, variety: e.target.value})}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '14px', fontWeight: 500, color: '#475569', marginBottom: '6px', display: 'block' }}>Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  style={styles.select}
                >
                  {PLOT_STATUSES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '24px' }}>
                <button
                  onClick={() => setShowEditModal(false)}
                  style={{ ...styles.glassButton, ...styles.secondaryButton, flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  onClick={saveEdit}
                  style={{ ...styles.glassButton, ...styles.primaryButton, flex: 1 }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}