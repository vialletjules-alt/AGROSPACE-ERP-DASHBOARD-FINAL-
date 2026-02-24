'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Marker, useMap, useMapEvents } from 'react-leaflet';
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
  Camera
} from 'lucide-react';
import { getCropColor, CROP_COLORS } from '../../lib/cropColors';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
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
}

// EUDR Compliance Questionnaire Interface
interface EUDRQuestionnaire {
  // Land Use History (2019-2024)
  landUse2019: string;
  landUse2020: string;
  landUse2021: string;
  landUse2022: string;
  landUse2023: string;
  landUse2024: string;
  
  // Deforestation verification
  noDeforestation: boolean;
  deforestationDate?: string;
  deforestationCause?: string;
  
  // Forest cover documents
  hasForestCoverDoc: boolean;
  forestCoverDocType?: string;
  
  // Satellite imagery comparison
  satelliteImageryAvailable: boolean;
  imagerySource?: string;
  
  // Community consent
  communityConsentObtained: boolean;
  consentDate?: string;
  consentDocNumber?: string;
  
  // Carbon stock assessment
  carbonStockAssessed: boolean;
  carbonStockTonnes?: number;
  
  // Biodiversity assessment
  biodiversityAssessed: boolean;
  biodiversityScore?: number;
  
  // Water source protection
  waterSourceProtected: boolean;
  protectionMeasures?: string;
  
  // Soil conservation
  soilConservationMeasures: boolean;
  soilMeasuresDetails?: string;
  
  // Organic certification
  isOrganicCertified: boolean;
  certificationBody?: string;
  certificationNumber?: string;
  
  // Photo documentation
  photos: string[];
  
  // Compliance status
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
  // EUDR fields
  eudrStatus?: 'pending' | 'approved' | 'rejected' | 'not_applicable';
  eudrDeforestationFree?: boolean;
  eudrLandUseRight?: boolean;
  eudrTraceability?: boolean;
  eudrProductionDate?: string;
  eudrGeolocation?: string;
  points: Point[];
  photos?: string[]; // Multiple photos captured
  createdAt: string;
}

const PLOT_STATUSES = [
  { value: 'preparation', label: 'In Preparation', color: '#eab308' },
  { value: 'culture', label: 'Growing', color: '#22c55e' },
  { value: 'harvested', label: 'Harvested', color: '#3b82f6' },
  { value: 'fallow', label: 'Fallow', color: '#6b7280' }
] as const;

// Styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: '#ffffff',
    color: 'black',
    padding: '24px',
  },
  header: {
    background: 'transparent',
    backdropFilter: 'none',
    borderBottom: '1px solid #e5e5e5',
    padding: '16px 24px',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  headerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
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
    background: '#10b981',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: '24px',
    fontWeight: 700,
    color: 'black',
  },
  subtitle: {
    fontSize: '12px',
    color: '#666666',
    margin: 0,
  },
  trackingBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: 'rgba(239, 68, 68, 0.2)',
    border: '1px solid rgba(239, 68, 68, 0.5)',
    borderRadius: '9999px',
    animation: 'pulse 2s infinite',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
    maxWidth: '1400px',
    margin: '24px auto',
  },
  mapCard: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid #e5e5e5',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  },
  cardHeader: {
    padding: '16px',
    borderBottom: '1px solid #e5e5e5',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: 600,
    margin: 0,
    color: 'black',
  },
  mapContainer: {
    height: '600px',
    position: 'relative',
    cursor: 'crosshair',
  },
  statsOverlay: {
    position: 'absolute',
    bottom: '16px',
    left: '16px',
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(12px)',
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid #e5e5e5',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    borderRadius: '16px',
    padding: '16px',
  },
  sidebarCard: {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid #e5e5e5',
    padding: '24px',
  },
  instructionItem: {
    display: 'flex',
    gap: '12px',
    marginBottom: '12px',
  },
  instructionNumber: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#10b981',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  alertBox: {
    marginTop: '24px',
    padding: '16px',
    background: '#fef3c7',
    border: '1px solid #fcd34d',
    borderRadius: '12px',
    display: 'flex',
    gap: '8px',
    color: '#92400e',
    fontSize: '14px',
  },
  button: {
    padding: '12px 20px',
    borderRadius: '10px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.2s',
    border: 'none',
  },
  primaryButton: {
    background: '#10b981',
    color: 'white',
  },
  dangerButton: {
    background: '#dc2626',
    color: 'white',
  },
  secondaryButton: {
    background: '#e5e5e5',
    color: 'black',
    border: '1px solid #d4d4d4',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    background: '#ffffff',
    border: '1px solid #e5e5e5',
    borderRadius: '10px',
    color: 'black',
    fontSize: '14px',
    outline: 'none',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    background: '#ffffff',
    border: '1px solid #e5e5e5',
    borderRadius: '10px',
    color: 'black',
    fontSize: '14px',
    cursor: 'pointer',
    outline: 'none',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    backdropFilter: 'blur(4px)',
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    overflowY: 'auto',
  },
  modal: {
    background: '#1e293b',
    borderRadius: '16px',
    border: '1px solid #334155',
    maxWidth: '900px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  modalHeader: {
    padding: '24px',
    borderBottom: '1px solid #334155',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    background: '#1e293b',
    zIndex: 10,
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#34d399',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: 0,
  },
  modalBody: {
    padding: '24px',
  },
  section: {
    marginBottom: '24px',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    borderBottom: '1px solid #334155',
    paddingBottom: '8px',
    marginBottom: '16px',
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
    padding: '12px',
    background: 'rgba(15, 23, 42, 0.5)',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  actionButtons: {
    display: 'flex',
    gap: '16px',
    paddingTop: '24px',
    borderTop: '1px solid #334155',
  },
  savedPlotsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginTop: '16px',
  },
  plotCard: {
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid #334155',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

export default function GeofencingPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [savedPlots, setSavedPlots] = useState<PlotData[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<PlotData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [simulationModeActive, setSimulationModeActive] = useState(false);
  const simulationIntervalRef = useRef<number | null>(null);
  const isSimulationMode = simulationModeActive;
  
  // EUDR Compliance State
  const [showEUDRModal, setShowEUDRModal] = useState(false);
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

  const detectAngle = (currentHeading: number, lastHeading: number): boolean => {
    const diff = Math.abs(currentHeading - lastHeading);
    const normalizedDiff = diff > 180 ? 360 - diff : diff;
    return normalizedDiff > 30 && normalizedDiff < 150;
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      alert('La géolocalisation n\'est pas supportée par votre navigateur');
      return;
    }

    setIsTracking(true);
    setPoints([]);
    
    let lastHeading: number | null = null;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, heading: geoHeading } = position.coords;
        const newPoint: Point = {
          lat: latitude,
          lng: longitude,
          timestamp: Date.now(),
        };

        const currentHead = heading || geoHeading || 0;
        
        if (lastHeading !== null && detectAngle(currentHead, lastHeading)) {
          newPoint.isAngle = true;
          setTimeout(() => {
            if (confirm('Angle detected! Do you want to take a photo of this corner of the plot?')) {
              fileInputRef.current?.click();
            }
          }, 100);
        }

        lastHeading = currentHead;
        setCurrentPosition([latitude, longitude]);
        setPoints(prev => {
          const newPoints = [...prev, newPoint];
          // REMOVED: Automatic validation when closing polygon
          // User must click "Finalize" button to open form
          // if (newPoints.length > 10) {
          //   const distanceToStart = calculateDistance(newPoints[0], newPoint);
          //   if (distanceToStart < 5) {
          //     setShowCompletionModal(true);
          //     stopTracking();
          //   }
          // }
          return newPoints;
        });
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Erreur de géolocalisation: ' + error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (event) => {
        if (event.alpha !== null) {
          setHeading(event.alpha);
        }
      });
    }
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  // Simulation mode - walks around a predefined polygon
  const startSimulation = () => {
    setSimulationModeActive(true);
    setIsTracking(true);
    setPoints([]);
    
    // Create a simulated polygon around a point in Ethiopia
    const centerLat = 9.145;
    const centerLng = 40.489;
    const radius = 0.002; // approximately 200m
    
    // Define 6 corners of a hexagon-like shape
    const simulationPoints = [
      { lat: centerLat + radius, lng: centerLng },
      { lat: centerLat + radius * 0.5, lng: centerLng + radius },
      { lat: centerLat - radius * 0.5, lng: centerLng + radius },
      { lat: centerLat - radius, lng: centerLng },
      { lat: centerLat - radius * 0.5, lng: centerLng - radius },
      { lat: centerLat + radius * 0.5, lng: centerLng - radius },
      { lat: centerLat + radius, lng: centerLng }, // return to start
    ];
    
    let currentPointIndex = 0;
    let stepsInCurrentSegment = 0;
    const stepsPerSegment = 20;
    
    const simulateStep = () => {
      if (currentPointIndex >= simulationPoints.length - 1) {
        // Completed the loop - REMOVED automatic validation
        // User must click "Finalize" button to open form
        setIsTracking(false);
        setSimulationModeActive(false);
        if (simulationIntervalRef.current) {
          clearInterval(simulationIntervalRef.current);
        }
        // setShowCompletionModal(true); // REMOVED - Manual validation only
        // Stop tracking but don't open modal automatically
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
      };
      
      // Detect angle at corners
      if (stepsInCurrentSegment === 0 && currentPointIndex > 0) {
        newPoint.isAngle = true;
      }
      
      setPoints(prev => [...prev, newPoint]);
      setCurrentPosition([currentLat, currentLng]);
      
      // Calculate heading direction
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

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && points.length > 0) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const updatedPoints = [...points];
        updatedPoints[updatedPoints.length - 1].photo = reader.result as string;
        setPoints(updatedPoints);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle multiple photo capture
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
            // All photos processed, add to existing photos
            setEudrPhotos([...eudrPhotos, ...newPhotos]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset input to allow selecting same files again
    e.target.value = '';
  };

  // Remove a photo from the list
  const removePhoto = (index: number) => {
    const updated = [...eudrPhotos];
    updated.splice(index, 1);
    setEudrPhotos(updated);
  };

  const savePlot = () => {
    const area = calculateArea(points);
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
      status: (formData.status as any) || 'preparation',
      questionnaire: formData.questionnaire as any,
      points: points,
      photos: eudrPhotos, // Save all captured photos
      createdAt: new Date().toISOString(),
    };

    setSavedPlots(prev => [...prev, newPlot]);
    setSelectedPlot(newPlot);
    setShowCompletionModal(false);
    setPoints([]);
    setEudrPhotos([]); // Clear photos after saving
    alert('Plot saved successfully!');
  };

  const handleReGeofence = () => {
    setShowLoginModal(true);
  };

  const confirmReGeofence = () => {
    setShowLoginModal(false);
    setPoints([]);
    setSelectedPlot(null);
    startTracking();
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !selectedPlot) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Parcelle ${selectedPlot.plotId}</title>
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
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🌾 RAPPORT DE GÉOFENCING - AGROSPACE ERP</h1>
          <h2>Parcelle: ${selectedPlot.locationName} (ID: ${selectedPlot.plotId})</h2>
        </div>
        
        <div class="grid">
          <div class="section">
            <h3>👤 Informations Propriétaire</h3>
            <div class="field"><span class="label">Prénom:</span> <span class="value">${selectedPlot.firstName}</span></div>
            <div class="field"><span class="label">Nom:</span> <span class="value">${selectedPlot.lastName}</span></div>
            <div class="field"><span class="label">Téléphone:</span> <span class="value">${selectedPlot.phone}</span></div>
            <div class="field"><span class="label">FAYDA ID:</span> <span class="value">${selectedPlot.faydaId}</span></div>
          </div>
          
          <div class="section">
            <h3>🌱 Informations Culture</h3>
            <div class="field"><span class="label">Culture:</span> <span class="value">${selectedPlot.crop}</span></div>
            <div class="field"><span class="label">Variety:</span> <span class="value">${selectedPlot.variety}</span></div>
            <div class="field"><span class="label">Area:</span> <span class="value">${selectedPlot.sizeHa.toFixed(2)} ha</span></div>
          </div>
        </div>
        
        <div class="section">
          <h3>🗺️ Coordonnées GPS du Tracé</h3>
          <table>
            <tr><th>Point</th><th>Latitude</th><th>Longitude</th><th>Timestamp</th></tr>
            ${selectedPlot.points.map((p, i) => `
              <tr>
                <td>${i + 1}${p.isAngle ? ' (Angle)' : ''}</td>
                <td class="coordinates">${p.lat.toFixed(6)}</td>
                <td class="coordinates">${p.lng.toFixed(6)}</td>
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
        }
      },
    });
    return null;
  };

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

  const handleEdit = () => {
    setIsEditing(true);
    console.log('Editing mode:', isEditing);
    setShowEditModal(true);
  };

  const saveEdit = () => {
    if (selectedPlot) {
      const updatedPlot = { ...selectedPlot, ...formData };
      setSavedPlots(prev => prev.map(p => p.id === selectedPlot.id ? updatedPlot : p));
      setSelectedPlot(updatedPlot);
      setIsEditing(false);
      setShowEditModal(false);
      alert('Changes saved!');
    }
  };

  return (
    <div style={styles.container}>
      {/* Hidden file input - Multiple photos */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        capture="environment"
        multiple
        onChange={handleMultiPhotoCapture}
      />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.logoSection}>
            <div style={styles.logo}>
              <MapPin size={24} color="white" />
            </div>
            <div>
              <h1 style={styles.title}>Plot Management System</h1>
              <p style={styles.subtitle}>Smart Parcel Delineation System</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {isTracking && (
              <div style={styles.trackingBadge}>
                <div style={{ width: '8px', height: '8px', background: isSimulationMode ? '#8b5cf6' : '#ef4444', borderRadius: '50%' }} />
                <span style={{ color: isSimulationMode ? '#8b5cf6' : '#dc2626', fontSize: '14px', fontWeight: 500 }}>
                  {isSimulationMode ? 'SIMULATION...' : 'RECORDING...'}
                </span>
              </div>
            )}
            {heading !== null && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#f5f5f5', borderRadius: '8px' }}>
                <Compass size={16} color="#10b981" style={{ transform: `rotate(${heading}deg)` }} />
                <span style={{ fontSize: '14px', color: '#666666' }}>{Math.round(heading)}°</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main style={styles.mainGrid}>
        {/* Map Section */}
        <div style={styles.mapCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>
              <Navigation size={20} color="#34d399" />
              Plot Map
            </h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={isSimulationMode ? stopSimulation : (isTracking ? stopTracking : startTracking)}
                style={{
                  ...styles.button,
                  ...(isTracking || isSimulationMode ? styles.dangerButton : styles.primaryButton),
                  padding: '10px 16px',
                }}
              >
                {isTracking || isSimulationMode ? <X size={16} /> : <MapPin size={16} />}
                {isSimulationMode ? 'Stop Simulation' : (isTracking ? 'Stop' : 'Start')}
              </button>
              {!isTracking && !isSimulationMode && points.length === 0 && (
                <button
                  onClick={startSimulation}
                  style={{ ...styles.button, background: '#8b5cf6', color: 'white', padding: '10px 16px' }}
                >
                  <Navigation size={16} />
                  Simulation
                </button>
              )}
              {points.length > 0 && !isTracking && !isSimulationMode && (
                <button
                  onClick={handleReGeofence}
                  style={{ ...styles.button, ...styles.secondaryButton, padding: '10px 16px' }}
                >
                  <RotateCcw size={16} />
                  Redo
                </button>
              )}
              {/* FINALIZE BUTTON - Only trigger to open validation form */}
              {points.length > 0 && !isTracking && !isSimulationMode && (
                <button
                  onClick={() => setShowCompletionModal(true)}
                  style={{ ...styles.button, background: '#10b981', color: 'white', padding: '10px 16px', fontWeight: 600 }}
                >
                  <CheckCircle2 size={16} />
                  ✅ Finaliser le plot
                </button>
              )}
            </div>
          </div>
          
          <div style={styles.mapContainer}>
            <MapContainer
              center={[9.145, 40.489]}
              zoom={6}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapCenterHandler />
              <MapClickHandler />
              
              {points.length > 0 && (
                <>
                  <Polyline 
                    positions={points.map(p => [p.lat, p.lng])} 
                    color="#10B981" 
                    weight={3}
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
                        html: `<div style="width: 20px; height: 20px; border-radius: 50%; ${point.isAngle ? 'background: #f97316; border: 2px solid white;' : 'background: #10b981;'} box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">${idx + 1}</div>`,
                        iconSize: [20, 20],
                        iconAnchor: [10, 10],
                      })}
                    />
                  ))}
                </>
              )}
              
              {currentPosition && isTracking && (
                <Marker 
                  position={currentPosition}
                  icon={L.divIcon({
                    className: 'current-position',
                    html: '<div style="width: 24px; height: 24px; background: #06b6d4; border-radius: 50%; border: 4px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); animation: pulse 2s infinite;"></div>',
                    iconSize: [24, 24],
                    iconAnchor: [12, 12],
                  })}
                />
              )}
            </MapContainer>
            
            {/* Stats overlay */}
            <div style={styles.statsOverlay}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                <div>
                  <p style={{ color: '#666666', margin: 0 }}>Points</p>
                  <p style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: 'black' }}>{points.length}</p>
                </div>
                <div>
                  <p style={{ color: '#666666', margin: 0 }}>Area</p>
                  <p style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#10b981' }}>
                    {calculateArea(points).toFixed(2)} ha
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          {selectedPlot ? (
            <div style={styles.sidebarCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Détails de la Parcelle</h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={handleEdit} style={{ ...styles.button, background: '#334155', padding: '8px', borderRadius: '8px' }}>
                    <Edit3 size={16} color="#34d399" />
                  </button>
                  <button onClick={handlePrint} style={{ ...styles.button, background: '#334155', padding: '8px', borderRadius: '8px' }}>
                    <Printer size={16} color="#34d399" />
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
                  <span style={{ color: '#94a3b8' }}>Propriétaire</span>
                  <span style={{ fontWeight: 500 }}>{selectedPlot.firstName} {selectedPlot.lastName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
                  <span style={{ color: '#94a3b8' }}>Téléphone</span>
                  <span style={{ fontWeight: 500 }}>{selectedPlot.phone}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
                  <span style={{ color: '#94a3b8' }}>Culture</span>
                  <span style={{ fontWeight: 500 }}>{selectedPlot.crop}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #334155' }}>
                  <span style={{ color: '#94a3b8' }}>Area</span>
                  <span style={{ fontWeight: 500, color: '#34d399' }}>{selectedPlot.sizeHa.toFixed(2)} ha</span>
                </div>
              </div>

              <button
                onClick={handleReGeofence}
                style={{ ...styles.button, ...styles.primaryButton, width: '100%', marginTop: '16px', padding: '12px' }}
              >
                <RotateCcw size={16} />
                Redo Geofencing
              </button>
            </div>
          ) : (
            <div style={styles.sidebarCard}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Smartphone size={20} color="#34d399" />
                Instructions
              </h3>
              <div>
                <div style={styles.instructionItem}>
                  <span style={styles.instructionNumber}>1</span>
                  <span style={{ fontSize: '14px', color: '#cbd5e1' }}>Click "Start" and walk along the border</span>
                </div>
                <div style={styles.instructionItem}>
                  <span style={styles.instructionNumber}>2</span>
                  <span style={{ fontSize: '14px', color: '#cbd5e1' }}>The app automatically detects corners</span>
                </div>
                <div style={styles.instructionItem}>
                  <span style={styles.instructionNumber}>3</span>
                  <span style={{ fontSize: '14px', color: '#cbd5e1' }}>Return to starting point to complete</span>
                </div>
                <div style={styles.instructionItem}>
                  <span style={styles.instructionNumber}>4</span>
                  <span style={{ fontSize: '14px', color: '#cbd5e1' }}>Fill in the form and validate</span>
                </div>
              </div>
              
              <div style={styles.alertBox}>
                <AlertCircle size={20} />
                <p>Keep your phone horizontal for better accuracy.</p>
              </div>
            </div>
          )}

          {/* Saved Plots */}
          {savedPlots.length > 0 && (
            <div style={styles.sidebarCard}>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={20} color="#34d399" />
                Parcelles ({savedPlots.length})
              </h3>
              <div style={styles.savedPlotsGrid}>
                {savedPlots.map(plot => (
                  <div 
                    key={plot.id}
                    onClick={() => setSelectedPlot(plot)}
                    style={{
                      ...styles.plotCard,
                      background: selectedPlot?.id === plot.id ? 'rgba(52, 211, 153, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                      borderColor: selectedPlot?.id === plot.id ? '#34d399' : '#334155',
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{plot.locationName}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {plot.crop} • {plot.sizeHa.toFixed(2)} ha
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EUDR Compliance Button */}
          <div style={styles.sidebarCard}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Leaf size={20} color="#10b981" />
              EUDR Compliance
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
              Complete the EU Deforestation Regulation (EUDR) questionnaire for your plots to ensure compliance with EU market requirements.
            </p>
            <button
              onClick={() => setShowEUDRModal(true)}
              style={{
                ...styles.button,
                background: '#10b981',
                color: 'white',
                width: '100%',
                padding: '12px',
              }}
            >
              <Leaf size={18} />
              Start EUDR Assessment
            </button>
          </div>
        </div>
      </main>

      {/* Completion Modal */}
      {showCompletionModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <CheckCircle2 size={32} />
                Géofencing Terminé!
              </h2>
              <button onClick={() => setShowCompletionModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#94a3b8" />
              </button>
            </div>

            <div style={styles.modalBody}>
              <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
                You have closed the plot. Complete the information below.
              </p>

              {/* Form */}
              <div style={styles.formGrid}>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Prénom</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="Prénom"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Nom</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="Nom"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Plot ID</label>
                  <input
                    type="text"
                    value={formData.plotId}
                    onChange={e => setFormData({...formData, plotId: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="ID Parcelle"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>FAYDA ID</label>
                  <input
                    type="text"
                    value={formData.faydaId}
                    onChange={e => setFormData({...formData, faydaId: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="ID FAYDA"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Téléphone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="+251..."
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Nom Location</label>
                  <input
                    type="text"
                    value={formData.locationName}
                    onChange={e => setFormData({...formData, locationName: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="Village, Zone"
                  />
                </div>
              </div>

              {/* Area display */}
              <div style={{ padding: '16px', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.3)', borderRadius: '12px', marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#34d399', fontWeight: 500 }}>Calculated Area</span>
                  <span style={{ fontSize: '24px', fontWeight: 700, color: '#34d399' }}>
                    {calculateArea(points).toFixed(2)} ha
                  </span>
                </div>
              </div>

              {/* Crop selection */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Culture</label>
                  <select
                    value={formData.crop}
                    onChange={e => setFormData({...formData, crop: e.target.value})}
                    style={{ ...styles.select, marginTop: '4px' }}
                  >
                    <option value="">Sélectionner...</option>
                    {ETHIOPIAN_CROPS.map(crop => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Variété</label>
                  <input
                    type="text"
                    value={formData.variety}
                    onChange={e => setFormData({...formData, variety: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                    placeholder="Variété"
                  />
                </div>
              </div>

              {/* Status */}
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Statut</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '8px' }}>
                  {PLOT_STATUSES.map(status => (
                    <button
                      key={status.value}
                      onClick={() => setFormData({...formData, status: status.value as any})}
                      style={{
                        padding: '12px',
                        borderRadius: '10px',
                        border: formData.status === status.value ? 'none' : '1px solid #475569',
                        background: formData.status === status.value ? status.color : '#1e293b',
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Questionnaire Section */}
              <div style={{ marginTop: '24px' }}>
                <h4 style={{ ...styles.sectionTitle, color: '#34d399' }}>
                  <Leaf size={20} style={{ marginRight: '8px' }} />
                  Agronomic Questionnaire
                </h4>
                
                {/* Plant Health */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#34d399', fontSize: '14px', marginBottom: '12px' }}>🌿 Plant Health</h5>
                  <div style={styles.checkboxGrid}>
                    {['Leaves are green', 'Plants are uniform', 'Leaves are firm', 'Flowers are visible'].map((label, idx) => (
                      <label key={label} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.questionnaire?.plantHealth?.[label.replace(/\s/g, '')] || false}
                          onChange={e => updateQuestionnaire('plantHealth', label.replace(/\s/g, ''), e.target.checked)}
                          style={{ marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13px' }}>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Threats */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#f87171', fontSize: '14px', marginBottom: '12px' }}>🐛 Threats</h5>
                  <div style={styles.checkboxGrid}>
                    {['Holes in leaves', 'Spots or powder', 'Spider webs', 'Plants eaten'].map((label, idx) => (
                      <label key={label} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.questionnaire?.threats?.[label.replace(/\s/g, '')] || false}
                          onChange={e => updateQuestionnaire('threats', label.replace(/\s/g, ''), e.target.checked)}
                          style={{ marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13px' }}>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Water & Soil */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '12px' }}>💧 Water & Soil</h5>
                  <div style={styles.checkboxGrid}>
                    {['Soil moisture at 5cm', 'Soil is dark', 'Cracks in soil', 'Water pooling'].map((label) => (
                      <label key={label} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.questionnaire?.waterSoil?.[label.replace(/\s/g, '')] || false}
                          onChange={e => updateQuestionnaire('waterSoil', label.replace(/\s/g, ''), e.target.checked)}
                          style={{ marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13px' }}>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Maintenance */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#fbbf24', fontSize: '14px', marginBottom: '12px' }}>🧹 Maintenance</h5>
                  <div style={styles.checkboxGrid}>
                    {['groundClean', 'weedsControlled', 'debrisInField', 'supportsInPlace'].map(key => (
                      <label key={key} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.questionnaire?.maintenance?.[key] || false}
                          onChange={e => updateQuestionnaire('maintenance', key, e.target.checked)}
                          style={{ marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13px' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Infrastructure */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#a78bfa', fontSize: '14px', marginBottom: '12px' }}>🏗️ Infrastructure</h5>
                  <div style={styles.checkboxGrid}>
                    {['fenceIntact', 'roadPassable', 'irrigationLeaking', 'idSignReadable'].map(key => (
                      <label key={key} style={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={formData.questionnaire?.infrastructure?.[key] || false}
                          onChange={e => updateQuestionnaire('infrastructure', key, e.target.checked)}
                          style={{ marginTop: '2px' }}
                        />
                        <span style={{ fontSize: '13px' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* EUDR Certification Section */}
              <div style={{ marginTop: '24px' }}>
                <h4 style={{ ...styles.sectionTitle, color: '#f59e0b' }}>
                  <Leaf size={20} style={{ marginRight: '8px' }} />
                  Certification EUDR (Optional)
                </h4>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                  EUDR (EU Deforestation Regulation) - Required for coffee, cocoa, soy, palm oil, rubber, beef, wood products
                </p>
                
                {/* EUDR Status */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>EUDR Status</label>
                  <select
                    value={formData.eudrStatus || ''}
                    onChange={e => {
                      const val = e.target.value;
                      setFormData({...formData, eudrStatus: val === '' ? undefined : val as 'pending' | 'approved' | 'rejected' | 'not_applicable'});
                    }}
                    style={{ ...styles.select, marginTop: '4px' }}
                  >
                    <option value="">Sélectionner...</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="not_applicable">Not Applicable</option>
                  </select>
                </div>

                {/* EUDR Declarations */}
                <div style={{ marginBottom: '16px' }}>
                  <h5 style={{ color: '#f59e0b', fontSize: '14px', marginBottom: '12px' }}>EUDR Declarations</h5>
                  <div style={styles.checkboxGrid}>
                    <label style={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.eudrDeforestationFree || false}
                        onChange={e => setFormData({...formData, eudrDeforestationFree: e.target.checked})}
                        style={{ marginTop: '2px' }}
                      />
                      <span style={{ fontSize: '13px' }}>Land is not deforestation-free after Dec 31, 2020</span>
                    </label>
                    <label style={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.eudrLandUseRight || false}
                        onChange={e => setFormData({...formData, eudrLandUseRight: e.target.checked})}
                        style={{ marginTop: '2px' }}
                      />
                      <span style={{ fontSize: '13px' }}>Have legal land use rights</span>
                    </label>
                    <label style={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={formData.eudrTraceability || false}
                        onChange={e => setFormData({...formData, eudrTraceability: e.target.checked})}
                        style={{ marginTop: '2px' }}
                      />
                      <span style={{ fontSize: '13px' }}>Can provide traceability to production plot</span>
                    </label>
                  </div>
                </div>

                {/* Production Date */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Production Date</label>
                  <input
                    type="date"
                    value={formData.eudrProductionDate || ''}
                    onChange={e => setFormData({...formData, eudrProductionDate: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                  />
                </div>

                {/* Geolocation */}
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Plot Coordinates</label>
                  <input
                    type="text"
                    placeholder="e.g., 9.145, 40.489 (decimal degrees)"
                    value={formData.eudrGeolocation || ''}
                    onChange={e => setFormData({...formData, eudrGeolocation: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={styles.actionButtons}>
                <button
                  onClick={() => setShowCompletionModal(false)}
                  style={{ ...styles.button, ...styles.secondaryButton, flex: 1, padding: '16px' }}
                >
                  Annuler
                </button>
                <button
                  onClick={savePlot}
                  style={{ ...styles.button, ...styles.primaryButton, flex: 1, padding: '16px' }}
                >
                  <Save size={20} />
                  Valider et Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <div style={styles.modalOverlay}>
          <div style={{ ...styles.modal, maxWidth: '400px' }}>
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <div style={{ width: '64px', height: '64px', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Lock size={32} color="#fbbf24" />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Authentification Requise</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
                Pour refaire le géofencing, confirmez votre identité.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  type="text"
                  placeholder="Identifiant"
                  style={styles.input}
                />
                <input
                  type="password"
                  placeholder="Mot de passe"
                  style={styles.input}
                />
                <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                  <button
                    onClick={() => setShowLoginModal(false)}
                    style={{ ...styles.button, ...styles.secondaryButton, flex: 1, padding: '12px' }}
                  >
                    Annuler
                  </button>
                  <button
                    onClick={confirmReGeofence}
                    style={{ ...styles.button, background: '#f59e0b', color: '#0f172a', flex: 1, padding: '12px', fontWeight: 700 }}
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedPlot && (
        <div style={styles.modalOverlay}>
          <div style={{ ...styles.modal, maxWidth: '600px' }}>
            <div style={styles.modalHeader}>
              <h2 style={{ ...styles.modalTitle, fontSize: '20px' }}>
                <Edit3 size={24} color="#34d399" />
                Modifier la Parcelle
              </h2>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#94a3b8" />
              </button>
            </div>
            
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Prénom</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={e => setFormData({...formData, firstName: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Nom</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={e => setFormData({...formData, lastName: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                  />
                </div>
              </div>
              
              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Téléphone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  style={{ ...styles.input, marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Culture</label>
                  <select
                    value={formData.crop}
                    onChange={e => setFormData({...formData, crop: e.target.value})}
                    style={{ ...styles.select, marginTop: '4px' }}
                  >
                    {ETHIOPIAN_CROPS.map(crop => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Variété</label>
                  <input
                    type="text"
                    value={formData.variety}
                    onChange={e => setFormData({...formData, variety: e.target.value})}
                    style={{ ...styles.input, marginTop: '4px' }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <label style={{ fontSize: '14px', color: '#cbd5e1' }}>Statut</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  style={{ ...styles.select, marginTop: '4px' }}
                >
                  {PLOT_STATUSES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '24px' }}>
                <button
                  onClick={() => setShowEditModal(false)}
                  style={{ ...styles.button, ...styles.secondaryButton, flex: 1, padding: '12px' }}
                >
                  Annuler
                </button>
                <button
                  onClick={saveEdit}
                  style={{ ...styles.button, background: '#10b981', color: '#0f172a', flex: 1, padding: '12px', fontWeight: 700 }}
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EUDR Compliance Modal */}
      {showEUDRModal && (
        <div style={styles.modalOverlay}>
          <div style={{...styles.modal, maxWidth: '1000px'}}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <Leaf size={32} />
                EUDR Compliance Questionnaire
              </h2>
              <button onClick={() => setShowEUDRModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#94a3b8" />
              </button>
            </div>

            <div style={styles.modalBody}>
              <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
                Complete this EU Deforestation Regulation (EUDR) questionnaire to ensure your plots comply with EU market requirements. All fields marked with * are required.
              </p>

              {/* Land Use History Section */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>1. Land Use History (2019-2024) *</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2019 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2019}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2019: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2020 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2020}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2020: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2021 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2021}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2021: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2022 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2022}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2022: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2023 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2023}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2023: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>2024 *</label>
                    <select 
                      value={eudrQuestionnaire.landUse2024}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, landUse2024: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="agricultural">Agricultural</option>
                      <option value="forest">Forest</option>
                      <option value="grassland">Grassland</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Deforestation Verification */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>2. Deforestation Verification * (Yes = Compliant)</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.noDeforestation}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, noDeforestation: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>I certify that no deforestation has occurred on this land since December 31, 2020</span>
                </label>
              </div>

              {/* Forest Cover Documents */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>3. Forest Cover Documents</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.hasForestCoverDoc}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, hasForestCoverDoc: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>I have forest cover documentation for this plot</span>
                </label>
                {eudrQuestionnaire.hasForestCoverDoc && (
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Document Type</label>
                    <select 
                      value={eudrQuestionnaire.forestCoverDocType || ''}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, forestCoverDocType: e.target.value})}
                      style={{ ...styles.select, marginTop: '4px' }}
                    >
                      <option value="">Select...</option>
                      <option value="satellite">Satellite Imagery</option>
                      <option value="survey">Land Survey Report</option>
                      <option value="certificate">Forest Certificate</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Community Consent */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>4. Community Consent *</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.communityConsentObtained}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, communityConsentObtained: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Community consent has been obtained for this land use</span>
                </label>
              </div>

              {/* Carbon Stock Assessment */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>5. Carbon Stock Assessment</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.carbonStockAssessed}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, carbonStockAssessed: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Carbon stock has been assessed</span>
                </label>
                {eudrQuestionnaire.carbonStockAssessed && (
                  <div>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Carbon Stock (tonnes CO2)</label>
                    <input 
                      type="number"
                      value={eudrQuestionnaire.carbonStockTonnes || ''}
                      onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, carbonStockTonnes: parseFloat(e.target.value)})}
                      style={{ ...styles.input, marginTop: '4px' }}
                      placeholder="Enter carbon stock value"
                    />
                  </div>
                )}
              </div>

              {/* Biodiversity Assessment */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>6. Biodiversity Assessment</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.biodiversityAssessed}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, biodiversityAssessed: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Biodiversity assessment has been conducted</span>
                </label>
              </div>

              {/* Water Source Protection */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>7. Water Source Protection</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.waterSourceProtected}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, waterSourceProtected: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Water sources are protected with appropriate measures</span>
                </label>
              </div>

              {/* Soil Conservation */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>8. Soil Conservation Measures</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.soilConservationMeasures}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, soilConservationMeasures: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Soil conservation measures are implemented</span>
                </label>
              </div>

              {/* Organic Certification */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>9. Organic Certification Status</h4>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px', cursor: 'pointer', marginBottom: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={eudrQuestionnaire.isOrganicCertified}
                    onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, isOrganicCertified: e.target.checked})}
                    style={{ width: '20px', height: '20px', accentColor: '#10b981' }}
                  />
                  <span style={{ color: '#e2e8f0' }}>Plot is certified organic</span>
                </label>
                {eudrQuestionnaire.isOrganicCertified && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Certification Body</label>
                      <input 
                        type="text"
                        value={eudrQuestionnaire.certificationBody || ''}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, certificationBody: e.target.value})}
                        style={{ ...styles.input, marginTop: '4px' }}
                        placeholder="e.g., USDA Organic"
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Certificate Number</label>
                      <input 
                        type="text"
                        value={eudrQuestionnaire.certificationNumber || ''}
                        onChange={e => setEudrQuestionnaire({...eudrQuestionnaire, certificationNumber: e.target.value})}
                        style={{ ...styles.input, marginTop: '4px' }}
                        placeholder="Certificate ID"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* ADDITIONAL PHOTOS */}
              <div style={styles.section}>
                <h4 style={{...styles.sectionTitle, color: '#34d399'}}>ADDITIONAL PHOTOS</h4>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '12px' }}>
                  Take multiple photos of the plot showing current land use, boundaries, and any relevant features.
                </p>
                
                {/* Photo Grid */}
                {eudrPhotos.length > 0 && (
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(3, 1fr)', 
                    gap: '8px', 
                    marginBottom: '12px' 
                  }}>
                    {eudrPhotos.map((photo, index) => (
                      <div key={index} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden' }}>
                        <img 
                          src={photo} 
                          alt={`Plot photo ${index + 1}`}
                          style={{ width: '100%', height: '80px', objectFit: 'cover' }}
                        />
                        <button
                          onClick={() => removePhoto(index)}
                          style={{
                            position: 'absolute',
                            top: '2px',
                            right: '2px',
                            background: 'rgba(220, 38, 38, 0.9)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px'
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Photo count and Add button */}
                <div style={{ 
                  border: eudrPhotos.length > 0 ? '1px solid #334155' : '2px dashed #334155', 
                  borderRadius: '10px', 
                  padding: '16px', 
                  textAlign: 'center',
                }}>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      width: '100%',
                      gap: '8px'
                    }}
                  >
                    <Camera size={32} color="#94a3b8" />
                    <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
                      {eudrPhotos.length > 0 ? 'Click to add more photos' : 'Click to take photos'}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>
                      {eudrPhotos.length} photo{eudrPhotos.length !== 1 ? 's' : ''} captured • JPG, PNG up to 10MB
                    </p>
                  </button>
                </div>
              </div>

              {/* Compliance Status */}
              <div style={{ ...styles.section, padding: '16px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '10px', border: '1px solid #10b981' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <CheckCircle2 size={24} color="#10b981" />
                  <span style={{ color: '#10b981', fontWeight: 600 }}>EUDR Compliance Status: Pending Review</span>
                </div>
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
                  Your questionnaire has been saved. An administrator will review your submission and update the compliance status.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', paddingTop: '24px' }}>
                <button
                  onClick={() => setShowEUDRModal(false)}
                  style={{ ...styles.button, ...styles.secondaryButton, flex: 1, padding: '12px' }}
                >
                  Save for Later
                </button>
                <button
                  onClick={() => {
                    setEudrQuestionnaire({...eudrQuestionnaire, complianceStatus: 'compliant'});
                    alert('EUDR Questionnaire submitted successfully!');
                    setShowEUDRModal(false);
                  }}
                  style={{ ...styles.button, background: '#10b981', color: '#0f172a', flex: 1, padding: '12px', fontWeight: 700 }}
                >
                  <Save size={18} />
                  Submit for Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
