import { useState, useRef, useEffect } from 'react';
import { Plus, Minus, Layers, MapPin, X, Grid, Map as MapIcon, Edit3, Camera, Satellite, Eraser, Activity, Trash2, Undo2, Redo2, Check, Search, Maximize2, Minimize2, Upload } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import { CROP_DATABASE, EUDR_QUESTIONS, HEALTH_QUESTIONS, getCropColorByName, CropInfo, EUDRQuestion, HealthQuestion } from '../Dasboard /cropDatabase';
import PlotCard from './PlotCard';

// --- EXPORTED HEALTH SCORING UTILITIES ---

// EUDR Questionnaire interface (10 questions)
export interface EUDRChecklist {
  existedBefore2020: boolean;
  noDeforestation: boolean;
  compliesWithLocalLaws: boolean;
  landRightsDocumented: boolean;
  noSocialConflictRisk: boolean;
  respectsHumanRights: boolean;
  authorizedInputs: boolean;
  traceabilityEnsured: boolean;
  soilAnalysisDone: boolean;
  eudrTrainingReceived: boolean;
}

// Default EUDR checklist
const getDefaultEUDRChecklist = (): EUDRChecklist => ({
  existedBefore2020: false,
  noDeforestation: true,
  compliesWithLocalLaws: true,
  landRightsDocumented: false,
  noSocialConflictRisk: true,
  respectsHumanRights: true,
  authorizedInputs: true,
  traceabilityEnsured: false,
  soilAnalysisDone: false,
  eudrTrainingReceived: false,
});

// Health questionnaire interface (10 questions)
export interface HealthQuestionnaire {
  signsOfDisease: boolean;
  pestPresence: boolean;
  soilErosion: boolean;
  irrigationFunctional: boolean;
  normalPlantHeight: boolean;
  uniformFoliageColor: boolean;
  droughtZones: boolean;
  inputsAppliedRecently: boolean;
  correctPlantDensity: boolean;
  generalCondition: boolean; // Yes/No
}

// Default health questionnaire
const getDefaultHealthQuestionnaire = (): HealthQuestionnaire => ({
  signsOfDisease: false,
  pestPresence: false,
  soilErosion: false,
  irrigationFunctional: true,
  normalPlantHeight: true,
  uniformFoliageColor: true,
  droughtZones: false,
  inputsAppliedRecently: false,
  correctPlantDensity: true,
  generalCondition: true,
});

// Calculate health score from questionnaire
const calculateHealthQuestionnaireScore = (health: HealthQuestionnaire): number => {
  let score = 0;
  // First 9 questions (Yes = 10%, No = 0%)
  if (!health.signsOfDisease) score += 10;
  if (!health.pestPresence) score += 10;
  if (!health.soilErosion) score += 10;
  if (health.irrigationFunctional) score += 10;
  if (health.normalPlantHeight) score += 10;
  if (health.uniformFoliageColor) score += 10;
  if (!health.droughtZones) score += 10;
  if (health.inputsAppliedRecently) score += 10;
  if (health.correctPlantDensity) score += 10;
  // 10th question (Yes = 10%, No = 0%)
  if (health.generalCondition) score += 10;
  return score; // Max 100%
};

// Calculate EUDR compliance score
const calculateEUDRScore = (eudr: EUDRChecklist): number => {
  const answers = Object.values(eudr);
  const compliantAnswers = answers.filter(Boolean).length;
  return Math.round((compliantAnswers / answers.length) * 100);
};

// Checkbox-based health assessment interface
export interface HealthChecklist {
  // État des Plantes (Plant Health) - 4 questions
  leavesGreen: boolean;
  plantsUniformSize: boolean;
  leavesFirm: boolean;
  flowersFruitsVisible: boolean;
  
  // Menaces (Pests & Diseases) - 4 questions
  holesInLeaves: boolean;
  spotsOrPowder: boolean;
  spiderWebsNests: boolean;
  animalsEatingPlants: boolean;
  
  // Eau & Sol (Water & Soil) - 4 questions
  soilMoist5cm: boolean;
  soilDarkColor: boolean;
  cracksInSoil: boolean;
  waterPooling: boolean;
  
  // Entretien (Maintenance) - 4 questions
  noWeedsBetweenRows: boolean;
  weedsNotTallerThanCrop: boolean;
  noDebrisInField: boolean;
  supportsNetsInPlace: boolean;
  
  // Infrastructure & Logistique - 4 questions
  fenceIntact: boolean;
  accessRoadAccessible: boolean;
  irrigationNotLeaking: boolean;
  signReadable: boolean;
}

// Default checklist
const getDefaultChecklist = (): HealthChecklist => ({
  leavesGreen: false,
  plantsUniformSize: false,
  leavesFirm: false,
  flowersFruitsVisible: false,
  holesInLeaves: false,
  spotsOrPowder: false,
  spiderWebsNests: false,
  animalsEatingPlants: false,
  soilMoist5cm: false,
  soilDarkColor: false,
  cracksInSoil: false,
  waterPooling: false,
  noWeedsBetweenRows: false,
  weedsNotTallerThanCrop: false,
  noDebrisInField: false,
  supportsNetsInPlace: false,
  fenceIntact: false,
  accessRoadAccessible: false,
  irrigationNotLeaking: false,
  signReadable: false,
});

// Calculate health score from checklist (each checked = +5%)
const calculateChecklistScore = (checklist: HealthChecklist): number => {
  let checked = 0;
  const items = Object.values(checklist);
  items.forEach(item => { if (item) checked++; });
  return checked * 5; // 20 questions × 5% = 100%
};

export interface HealthCriteria {
  soilQuality: number;        // Soil fertility and type (0-10)
  elevationOptimal: number;    // Elevation suitability for crop (0-10)
  slopeGrade: number;          // Terrain slope (0-10)
  pestPressure: number;        // Pest infestation level (0-10)
  weedControl: number;         // Weed management (0-10)
  waterAvailability: number;    // Water/irrigation adequacy (0-10)
  fertilizationLevel: number;  // Nutrient management (0-10)
  weatherStress: number;       // Weather-related stress (0-10)
  cropVigor: number;          // Visual crop health (0-10)
  harvestReadiness: number;    // Harvest timing (0-10)
}

export interface Plot {
  id: string;
  farmerName: string;
  farmerSurname: string;
  phone: string;
  faydaId: string;
  sizeHa: number;
  elevation: number;
  slope: string;
  soilType: string;
  locationName: string;
  coordinates: { lat: number; lng: number };
  boundaryPath: string;
  polygonCoords?: [number, number][];
  crop: string;
  variety: string;
  plantDate: string;
  harvestDateEst: string;
  status: string;
  healthScore: number;
  healthChecklist?: HealthChecklist; // 20-point health checklist
  healthQuestionnaire?: HealthQuestionnaire; // 10-question health questionnaire
  eudrScore?: number; // EUDR compliance score (0-100%)
  eudrChecklist?: EUDRChecklist; // EUDR compliance checklist
  membershipStatus: string;
  objective: string;
  activities: string[];
  photoUrl: string;
  photos?: string[];
  financials: {
    inputCosts: number;
    laborCosts: number;
    machineryCosts: number;
    otherCosts: number;
    projectedYield: number;
    marketPrice: number;
  };
}

// Ethiopian crop-specific optimal ranges
export const CROP_OPTIMAL_RANGES: Record<string, { minElev: number; maxElev: number; soilTypes: string[] }> = {
  'Coffee (Arabica)': { minElev: 1500, maxElev: 2200, soilTypes: ['Volcanic', 'Loam', 'Clay'] },
  'Coffee (Robusta)': { minElev: 500, maxElev: 1500, soilTypes: ['Loam', 'Clay', 'Sandy'] },
  'Teff (Magna)': { minElev: 1700, maxElev: 3000, soilTypes: ['Clay', 'Loam'] },
  'Teff (Red)': { minElev: 1700, maxElev: 3000, soilTypes: ['Clay', 'Loam'] },
  'Corn (BH-540)': { minElev: 0, maxElev: 2500, soilTypes: ['Loam', 'Clay', 'Volcanic'] },
  'Corn (Kuleni)': { minElev: 0, maxElev: 2500, soilTypes: ['Loam', 'Clay'] },
  'Wheat (Durum)': { minElev: 1800, maxElev: 3000, soilTypes: ['Loam', 'Clay'] },
  'Wheat (Soft)': { minElev: 1500, maxElev: 3000, soilTypes: ['Loam', 'Clay'] },
  'Sesame (Humera)': { minElev: 500, maxElev: 1500, soilTypes: ['Sandy', 'Loam'] },
  'Sesame (Wollega)': { minElev: 500, maxElev: 1500, soilTypes: ['Loam', 'Clay'] },
  'Avocado (Hass)': { minElev: 1500, maxElev: 2500, soilTypes: ['Volcanic', 'Loam'] },
  'Enset': { minElev: 1000, maxElev: 2500, soilTypes: ['Clay', 'Loam'] },
  'Sorghum': { minElev: 0, maxElev: 2000, soilTypes: ['Loam', 'Clay'] },
  'Barley': { minElev: 2000, maxElev: 3500, soilTypes: ['Loam', 'Clay'] },
  'Chickpeas': { minElev: 1400, maxElev: 3000, soilTypes: ['Loam', 'Clay'] },
  'Beans': { minElev: 1000, maxElev: 2500, soilTypes: ['Loam', 'Volcanic'] },
  'Lentils': { minElev: 1500, maxElev: 3000, soilTypes: ['Loam', 'Clay'] },
  'Potatoes': { minElev: 1500, maxElev: 3000, soilTypes: ['Volcanic', 'Loam'] },
};

// Calculate health score based on 10 criteria
export const calculateHealthScore = (criteria: HealthCriteria): number => {
  // Weights for each criterion (total = 100%)
  const weights = {
    soilQuality: 0.12,        // 12% - Critical for Ethiopian soils
    elevationOptimal: 0.10,   // 10% - Altitude is crucial for Ethiopian crops
    slopeGrade: 0.08,         // 8% - Erosion control
    pestPressure: 0.12,       // 12% - Major issue in tropical agriculture
    weedControl: 0.10,        // 10% - Labor-intensive in Ethiopia
    waterAvailability: 0.15,  // 15% - Rainfed agriculture dependence
    fertilizationLevel: 0.10, // 10% - Nutrient management
    weatherStress: 0.08,      // 8% - Climate variability
    cropVigor: 0.10,          // 10% - Visual assessment
    harvestReadiness: 0.05,  // 5% - Harvest timing
  };

  const score = (
    criteria.soilQuality * weights.soilQuality +
    criteria.elevationOptimal * weights.elevationOptimal +
    criteria.slopeGrade * weights.slopeGrade +
    (10 - criteria.pestPressure) * weights.pestPressure + // Invert: lower pest pressure = higher score
    criteria.weedControl * weights.weedControl +
    criteria.waterAvailability * weights.waterAvailability +
    criteria.fertilizationLevel * weights.fertilizationLevel +
    (10 - criteria.weatherStress) * weights.weatherStress + // Invert: lower stress = higher score
    criteria.cropVigor * weights.cropVigor +
    criteria.harvestReadiness * weights.harvestReadiness
  );

  return Math.round(score);
};

// Generate default health criteria for a new plot
export const getDefaultHealthCriteria = (plot: Partial<Plot>): HealthCriteria => {
  return {
    soilQuality: plot.soilType ? calculateSoilScore(plot.soilType, plot.crop || 'Corn (BH-540)') : 5,
    elevationOptimal: plot.elevation ? calculateElevationScore(plot.elevation, plot.crop || 'Corn (BH-540)') : 5,
    slopeGrade: plot.slope ? calculateSlopeScore(plot.slope) : 5,
    pestPressure: 5, // Default middle score
    weedControl: 5,
    waterAvailability: 5,
    fertilizationLevel: 5,
    weatherStress: 5,
    cropVigor: 5,
    harvestReadiness: 5,
  };
};

// Calculate elevation suitability score
const calculateElevationScore = (elevation: number, crop: string): number => {
  const range = CROP_OPTIMAL_RANGES[crop];
  if (!range) return 5; // Default middle score
  
  if (elevation >= range.minElev && elevation <= range.maxElev) {
    return 10; // Optimal range
  } else if (elevation >= range.minElev - 200 && elevation <= range.maxElev + 200) {
    return 7; // Acceptable range
  } else if (elevation >= range.minElev - 500 && elevation <= range.maxElev + 500) {
    return 4; // Marginal
  } else {
    return 2; // Unsuitable
  }
};

// Calculate slope score
const calculateSlopeScore = (slope: string): number => {
  const slopeLower = slope.toLowerCase();
  if (slopeLower.includes('flat') || slopeLower === 'n/a') return 10;
  if (slopeLower.includes('medium') || slopeLower.includes('5%')) return 8;
  if (slopeLower.includes('gentle') || slopeLower.includes('3%')) return 9;
  if (slopeLower.includes('moderate') || slopeLower.includes('7%')) return 6;
  if (slopeLower.includes('steep') || slopeLower.includes('15%')) return 3;
  if (slopeLower.includes('very steep') || slopeLower.includes('20%')) return 1;
  return 5; // Default
};

// Calculate soil quality score
const calculateSoilScore = (soilType: string, crop: string): number => {
  const soilLower = soilType.toLowerCase();
  const range = CROP_OPTIMAL_RANGES[crop];
  
  // Check if soil type is optimal for crop
  if (range && range.soilTypes.some(s => soilLower.includes(s.toLowerCase()))) {
    return 10;
  }
  
  // General soil quality assessment
  if (soilLower.includes('volcanic')) return 9;
  if (soilLower.includes('loam')) return 8;
  if (soilLower.includes('clay')) return 7;
  if (soilLower.includes('sandy')) return 5;
  if (soilLower === 'n/a' || !soilType) return 5;
  
  return 6;
};

// Component to handle map clicks for drawing
const MapClickHandler = ({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) => {
  useMapEvents({
    click: (e: any) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

// Component to disable/enable map interactions during drawing mode
// NOTE: scrollWheelZoom is kept enabled to allow manual zooming during drawing
const MapInteractionController = ({ isDrawingMode }: { isDrawingMode: boolean }) => {
  const map = useMap();
  const prevZoom = useRef<number | null>(null);
  
  useEffect(() => {
    // DEBUG: Track zoom changes during drawing
    const handleZoomChange = () => {
      const currentZoom = map.getZoom();
      if (prevZoom.current !== null && prevZoom.current !== currentZoom) {
        console.warn('[DEBUG-ZOOM] Zoom changed during drawing mode:', {
          previousZoom: prevZoom.current,
          currentZoom,
          isDrawingMode
        });
      }
      prevZoom.current = currentZoom;
    };
    
    map.on('zoomend', handleZoomChange);
    
    if (isDrawingMode) {
      // Per spec: KEEP scrollWheelZoom ACTIVE for manual zooming
      // Per spec: KEEP dragPan ACTIVE for map movement
      // Only disable what interferes with drawing
      console.log('[DrawingMode] Keeping zoom/pan enabled, disabling drawing conflicts');
      
      // We keep dragging enabled so users can pan while drawing
      // map.dragging.enable(); // Optional: uncomment if you want panning during drawing
      
      // Disable interactions that conflict with drawing
      map.doubleClickZoom.disable();  // Prevent accidental zoom on double-click
      map.boxZoom.disable();           // Prevent box selection
      map.keyboard.disable();          // Prevent keyboard shortcuts during drawing
      
      // Force crosshair cursor for precision drawing
      map.getContainer().style.cursor = 'crosshair';
      
      // Note: scrollWheelZoom stays enabled (default behavior)
    } else {
      // Re-enable all map interactions when not drawing
      console.log('[DrawingMode] Enabling map interactions');
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
      
      // Reset cursor
      map.getContainer().style.cursor = '';
    }
    
    return () => {
      // Cleanup: ensure interactions are re-enabled when component unmounts
      console.log('[DrawingMode] Cleanup - re-enabling map interactions');
      map.dragging.enable();
      map.touchZoom.enable();
      map.doubleClickZoom.enable();
      map.scrollWheelZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();
      map.off('zoomend', handleZoomChange);
      map.getContainer().style.cursor = '';
    };
  }, [isDrawingMode, map]);
  
  return null;
};

// Component to handle Leaflet Draw integration
const DrawControl = ({ 
  isDrawingMode, 
  onDrawCreated 
}: { 
  isDrawingMode: boolean;
  onDrawCreated: (coords: [number, number][]) => void;
}) => {
  // Drawing is handled by custom MapClickHandler - no Leaflet.draw toolbar needed
  return null;
};

// Helper function to calculate area from polygon coordinates (Haversine formula)
const calculateArea = (coords: [number, number][]): number => {
  if (coords.length < 3) return 0;
  
  let area = 0;
  const n = coords.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const lat1 = coords[i][0] * Math.PI / 180;
    const lat2 = coords[j][0] * Math.PI / 180;
    const lng1 = coords[i][1] * Math.PI / 180;
    const lng2 = coords[j][1] * Math.PI / 180;
    
    area += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }
  
  area = Math.abs(area) * 6378137 * 6378137 / 2 / 10000; // Convert to hectares
  return area;
};

const getScoreLabel = (score: number): string => {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  if (score >= 20) return 'Poor';
  return 'Critical';
};

// Fix leaflet marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Use the comprehensive crop database
const AGRICULTURAL_PRODUCTS = CROP_DATABASE.map(crop => ({
  name: crop.name,
  defaultYield: crop.defaultYield,
  color: crop.color,
}));

// Helper to get crop color
const getCropColor = (cropName: string): string => {
  const product = AGRICULTURAL_PRODUCTS.find(p => p.name === cropName);
  return product?.color || '#22c55e';
};

type ModalType = 'none' | 'add_plot' | 'filter' | 'edit' | 'stats-plots' | 'stats-crops' | 'stats-health' | 'stats-repartition' | 'stats-produits';
type ViewType = 'grid' | 'map' | '3d';

const styles: Record<string, React.CSSProperties> = {
  card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  primaryBtn: { padding: '12px 20px', background: '#166534', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 300, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  iconButton: { padding: '8px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' },
  customInput: { padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '16px', width: '100%', background: '#ffffff', color: '#0f172a', fontWeight: 300 },
  label: { display: 'block', fontSize: '14px', fontWeight: 300, color: '#0f172a', marginBottom: '8px', textTransform: 'uppercase' as const, letterSpacing: '0.5px' },
  viewToggle: { display: 'flex', gap: '4px', background: '#f1f5f9', borderRadius: '8px', padding: '4px' },
  viewBtn: { padding: '8px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 300 },
  mapContainer: { height: '600px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' },
};

// PlotCardsGrid component
const PlotCardsGrid: React.FC<{ children: React.ReactNode; isFullscreen?: boolean }> = ({ children, isFullscreen }) => (
  <div style={{ 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
    gap: '16px',
    position: isFullscreen ? 'fixed' : 'relative',
    top: isFullscreen ? 0 : 'auto',
    left: isFullscreen ? 0 : 'auto',
    right: isFullscreen ? 0 : 'auto',
    bottom: isFullscreen ? 0 : 'auto',
    width: isFullscreen ? '100vw' : '100%',
    height: isFullscreen ? '100vh' : 'auto',
    marginTop: isFullscreen ? 0 : '0',
    marginLeft: isFullscreen ? 0 : '0',
    marginRight: isFullscreen ? 0 : '0',
    padding: isFullscreen ? '80px 16px 16px 16px' : '0',
    overflowY: isFullscreen ? 'auto' : 'visible',
    zIndex: isFullscreen ? 9998 : 'auto',
    alignContent: 'start',
    alignItems: 'start',
  }}>
    {children}
  </div>
);

const MyPlotManager = ({ plots, onPlotAdd, onPlotDelete, onPlotUpdate }: { plots: Plot[], onPlotAdd?: (plot: Plot) => void, onPlotDelete?: (id: string) => void, onPlotUpdate?: (plot: Plot) => void }) => {
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [filterQuery, setFilterQuery] = useState('');
  const [filterCrop, setFilterCrop] = useState('all');
  const [sortBy, setSortBy] = useState('farmerName');
  const [view, setView] = useState<ViewType>('map');
  const [mapLayer, setMapLayer] = useState<'street' | 'satellite'>('street');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isDrawingValidated, setIsDrawingValidated] = useState(false);
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [parcelCoords, setParcelCoords] = useState<[number, number][]>([]);
  const [parcelArea, setParcelArea] = useState<number>(0);
  const [editingPlot, setEditingPlot] = useState<Plot | null>(null);
  const [newPlotPhoto, setNewPlotPhoto] = useState<string>('');
  const [editPlotPhoto, setEditPlotPhoto] = useState<string>('');
  const [additionalPhotos, setAdditionalPhotos] = useState<string[]>([]);
  const [editAdditionalPhotos, setEditAdditionalPhotos] = useState<string[]>([]);
  
  // Color selector popup state
  const [showColorSelector, setShowColorSelector] = useState(false);
  const [selectedCropColor, setSelectedCropColor] = useState('#22c55e');
  const [cropSearchQuery, setCropSearchQuery] = useState('');
  
  // EUDR Questionnaire State
  const [eudrChecklist, setEudrChecklist] = useState<EUDRChecklist>(getDefaultEUDRChecklist());
  const eudrScore = calculateEUDRScore(eudrChecklist);
  
  // Health Questionnaire State
  const [healthQuestionnaire, setHealthQuestionnaire] = useState<HealthQuestionnaire>(getDefaultHealthQuestionnaire());
  const healthQuestionnaireScore = calculateHealthQuestionnaireScore(healthQuestionnaire);
  
  // Toggle EUDR questionnaire section visibility
  const [showEUDRScoring, setShowEUDRScoring] = useState(false);
  const [showNewHealthQuestionnaire, setShowNewHealthQuestionnaire] = useState(false);
  
  // Health Checklist State (20 checkbox questions)
  const [healthChecklist, setHealthChecklist] = useState<HealthChecklist>(getDefaultChecklist());
  
  // Calculate score from checklist
  const checklistScore = calculateChecklistScore(healthChecklist);
  
  // Toggle health scoring section visibility
  const [showHealthScoring, setShowHealthScoring] = useState(false);
  const [selectedPlotCenter, setSelectedPlotCenter] = useState<[number, number] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const editCameraInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  
  // Handler for when a shape is drawn
  const handleDrawCreated = (coords: [number, number][]) => {
    console.log('Shape drawn with coords:', coords);
    setParcelCoords(coords);
    // Calculate area
    if (coords.length >= 3) {
      const area = calculateArea(coords);
      setParcelArea(area);
      console.log('Area calculated:', area);
      // Open color selector after polygon is closed
      setShowColorSelector(true);
      setIsDrawingValidated(true);
    }
    // Exit drawing mode after creating a shape
    setIsDrawingMode(false);
  };

  // Component to handle map center updates
  const MapController = ({ center, zoom, isDrawingMode }: { center: [number, number], zoom?: number, isDrawingMode?: boolean }) => {
    const map = useMap();
    const prevValues = useRef<{ center?: [number, number], zoom?: number }>({});
    
    useEffect(() => {
      // DEBUG: Log center/zoom changes
      console.log('[DEBUG-MapController] center changed:', {
        prevCenter: prevValues.current.center,
        newCenter: center,
        prevZoom: prevValues.current.zoom,
        newZoom: zoom,
        isDrawingMode
      });
      
      if (center) {
        // Only flyTo when NOT in drawing mode to prevent auto-zoom during drawing
        if (!isDrawingMode) {
          console.log('[DEBUG-MapController] Executing flyTo (not in drawing mode)');
          map.flyTo(center, zoom || 12, { duration: 1.5 });
        } else {
          console.log('[DEBUG-MapController] SKIPPING flyTo during drawing mode');
        }
      }
      
      prevValues.current = { center, zoom };
    }, [center, zoom, isDrawingMode]);
    return null;
  };

  // Initialize edit photo when editingPlot changes
  useEffect(() => {
    if (editingPlot) {
      setEditPlotPhoto(editingPlot.photoUrl || '');
    }
  }, [editingPlot]);

  const handleDeletePlot = (id: string) => {
    if (window.confirm('Are you sure you want to delete this plot?')) {
      if (onPlotDelete) {
        onPlotDelete(id);
      }
    }
  };

  // Clear parcel when modal closes (not when opening)
  useEffect(() => {
    if (activeModal === 'none') {
      // Only clear if we're not in drawing mode
      if (!isDrawingMode) {
        setParcelCoords([]);
        setParcelArea(0);
      }
    }
  }, [activeModal, isDrawingMode]);

  const filteredPlots = plots.filter((p: Plot) => {
    const matchesSearch = p.farmerName.toLowerCase().includes(filterQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(filterQuery.toLowerCase()) ||
      p.crop.toLowerCase().includes(filterQuery.toLowerCase());
    const matchesCrop = filterCrop === 'all' || p.crop === filterCrop;
    return matchesSearch && matchesCrop;
  }).sort((a: Plot, b: Plot) => {
    if (sortBy === 'farmerName') return a.farmerName.localeCompare(b.farmerName);
    if (sortBy === 'sizeHa') return b.sizeHa - a.sizeHa;
    if (sortBy === 'healthScore') return b.healthScore - a.healthScore;
    return 0;
  });

  // DEBUG: Log crop database analysis
  useEffect(() => {
    console.log('[DEBUG] Crop Database Analysis:');
    console.log('- AGRICULTURAL_PRODUCTS count:', AGRICULTURAL_PRODUCTS.length);
    console.log('- Expected (per spec): 50 crops');
    console.log('- Missing crops from spec:', ['Teff (Magna)', 'Teff (Red)', 'Sorghum', 'Barley', 'Chickpeas', 'Lentils', 'Potatoes', 'Enset'].filter(c => !AGRICULTURAL_PRODUCTS.find(p => p.name.includes(c.split(' ')[0]))).join(', ') || 'None');
    
    console.log('[DEBUG] EUDR Questionnaire Analysis:');
    console.log('- Health questionnaire exists: YES (20 questions)');
    console.log('- EUDR questionnaire exists: NO (spec requires 10 questions)');
    
    console.log('[DEBUG] Color Selector Analysis:');
    console.log('- Color popup after polygon close: NO (spec requires popup)');
    console.log('- Current polygon color: #22c55e (hardcoded green)');
    
    console.log('[DEBUG] Drawing Tools Analysis:');
    console.log('- Undo button: EXISTS');
    console.log('- Redo button: MISSING (spec requires redo)');
    console.log('- Finish/Complete polygon button: MISSING');
  }, []);

  const uniqueCrops = [...new Set(plots.map((p: Plot) => p.crop))];

  // Group plots by farmer info
  const groupedPlots = plots.reduce((acc: Record<string, Plot[]>, plot: Plot) => {
    const key = `${plot.farmerName}-${plot.farmerSurname}-${plot.faydaId}-${plot.phone}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(plot);
    return acc;
  }, {});

  const groupedPlotsArray = Object.values(groupedPlots);

  const mapCenter: [number, number] = plots.length > 0 
    ? [plots[0].coordinates.lat, plots[0].coordinates.lng] 
    : [9.145, 40.489];

  // Fullscreen toggle function
  const handleFullscreenToggle = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div style={{ padding: isFullscreen ? '0' : '24px', maxWidth: isFullscreen ? '100%' : '1600px', margin: '0 auto', position: isFullscreen ? 'fixed' : 'relative', top: isFullscreen ? 0 : 'auto', left: isFullscreen ? 0 : 'auto', right: isFullscreen ? 0 : 'auto', bottom: isFullscreen ? 0 : 'auto', zIndex: isFullscreen ? 2000 : 'auto', background: isFullscreen ? 'white' : 'transparent', height: isFullscreen ? '100vh' : 'auto', overflow: isFullscreen ? 'hidden' : 'auto' }}>
      {/* Header - Normal mode */}
      {!isFullscreen && (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '48px', height: '48px', background: '#166534', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <MapPin size={24} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#0f172a', margin: 0 }}>PLOT MANAGEMENT SYSTEM</h1>
            <p style={{ margin: 0, color: '#64748b' }}>Overview of your agricultural areas</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        </div>
      </div>
      )}

      {/* Header - Fullscreen mode with glassmorphism */}
      {isFullscreen && (
        <div style={{
          position: 'fixed',
          top: 8,
          left: 100,
          right: 8,
          zIndex: 10000,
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
        }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(241, 245, 249, 0.8)', borderRadius: '8px', padding: '4px' }}>
              <button 
                style={{ ...styles.viewBtn, background: view === 'grid' ? '#166534' : 'transparent', color: view === 'grid' ? 'white' : '#000000', boxShadow: view === 'grid' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 14px', fontSize: '13px' }} 
                onClick={() => setView('grid')}
              >
                <Grid size={16} /> Grid
              </button>
              <button 
                style={{ ...styles.viewBtn, background: view === 'map' ? '#166534' : 'transparent', color: view === 'map' ? 'white' : '#000000', boxShadow: view === 'map' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 14px', fontSize: '13px' }} 
                onClick={() => setView('map')}
              >
                <MapIcon size={16} /> Map
              </button>
            </div>
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(241, 245, 249, 0.8)', borderRadius: '8px', padding: '4px' }}>
              <button 
                style={{ ...styles.viewBtn, background: mapLayer === 'street' ? '#166534' : 'transparent', color: mapLayer === 'street' ? 'white' : '#000000', boxShadow: mapLayer === 'street' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 14px', fontSize: '13px' }} 
                onClick={() => setMapLayer('street')}
              >
                <MapIcon size={16} /> Street
              </button>
              <button 
                style={{ ...styles.viewBtn, background: mapLayer === 'satellite' ? '#166534' : 'transparent', color: mapLayer === 'satellite' ? 'white' : '#000000', boxShadow: mapLayer === 'satellite' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 14px', fontSize: '13px' }} 
                onClick={() => setMapLayer('satellite')}
              >
                <Satellite size={16} /> Satellite
              </button>
            </div>
            {/* Draw a Plot button */}
            <button 
              onClick={() => { 
                if (!isDrawingMode && parcelCoords.length === 0) {
                  setIsDrawingMode(true); 
                  setView('map');
                } else if (isDrawingMode && parcelCoords.length > 0) {
                  setIsDrawingValidated(true);
                  setActiveModal('add_plot');
                } else if (isDrawingMode) {
                  setIsDrawingMode(false);
                  setIsEraserMode(false);
                }
                setView('map');
              }}
              style={{
                padding: '8px 14px',
                background: isDrawingMode ? '#1976D2' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
              }}
            >
              <Edit3 size={14} /> 
              {!isDrawingMode && parcelCoords.length === 0 && '✦ Draw a Plot'}
              {isDrawingMode && parcelCoords.length === 0 && '✦ Drawing...'}
              {isDrawingMode && parcelCoords.length > 0 && '✦ Finalize'}
              {!isDrawingMode && parcelCoords.length > 0 && '✦ Draw a Plot'}
            </button>
            {/* Validate button - appears when in drawing mode with any points */}
            {isDrawingMode && parcelCoords.length > 0 && (
              <button
                onClick={() => {
                  setIsDrawingValidated(true);
                  setActiveModal('add_plot');
                }}
                style={{
                  padding: '8px 14px',
                  background: '#16a34a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                }}
              >
                <Check size={14} /> ✅ Validate Plot
              </button>
            )}
            {/* Eraser button - shows when drawing mode */}
            {isDrawingMode && (
              <button
                onClick={() => setIsEraserMode(!isEraserMode)}
                style={{
                  padding: '8px 14px',
                  background: isEraserMode ? '#dc2626' : 'white',
                  color: isEraserMode ? 'white' : '#0f172a',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                <Eraser size={14} /> {isEraserMode ? 'Eraser On' : 'Eraser'}
              </button>
            )}
            {/* Undo button - shows when drawing mode */}
            {isDrawingMode && (
              <button
                onClick={() => setParcelCoords(parcelCoords.slice(0, -1))}
                disabled={parcelCoords.length === 0}
                style={{
                  padding: '8px 14px',
                  background: 'white',
                  color: '#0f172a',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: parcelCoords.length === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 500,
                  opacity: parcelCoords.length === 0 ? 0.5 : 1,
                }}
              >
                <Undo2 size={14} /> ↺ Undo
              </button>
            )}
            {/* Clear button - shows when drawing mode */}
            {isDrawingMode && (
              <button
                onClick={() => { setParcelCoords([]); setParcelArea(0); setIsEraserMode(false); }}
                disabled={parcelCoords.length === 0}
                style={{
                  padding: '8px 14px',
                  background: '#fee2e2',
                  color: '#dc2626',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  cursor: parcelCoords.length === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 500,
                  opacity: parcelCoords.length === 0 ? 0.5 : 1,
                }}
              >
                <Trash2 size={14} /> 🗑️ Clear
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {/* Zoom controls - placed left of Reduce button */}
            <div style={{ display: 'flex', gap: '4px', background: 'rgba(241, 245, 249, 0.8)', borderRadius: '8px', padding: '4px' }}>
              <button 
                style={{ ...styles.viewBtn, background: 'transparent', color: '#000000', padding: '8px 10px' }}
                onClick={() => {
                  const map = mapRef.current;
                  if (map) {
                    map.setZoom(map.getZoom() + 1);
                  }
                }}
                title="Zoom In"
              >
                <Plus size={16} />
              </button>
              <button 
                style={{ ...styles.viewBtn, background: 'transparent', color: '#000000', padding: '8px 10px' }}
                onClick={() => {
                  const map = mapRef.current;
                  if (map) {
                    map.setZoom(map.getZoom() - 1);
                  }
                }}
                title="Zoom Out"
              >
                <Minus size={16} />
              </button>
            </div>
            <button
              onClick={handleFullscreenToggle}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                background: '#166534',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                color: 'white',
                fontWeight: 500,
                fontSize: '13px',
              }}
            >
              <Minimize2 size={14} /> Reduce
            </button>
          </div>
        </div>
      )}

      {/* Stats cards - Hide in fullscreen mode */}
      {!isFullscreen && (
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '16px', 
        marginBottom: '40px' 
      }}>
        <div 
          style={{ 
            ...styles.card,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
          }}
          onClick={() => setActiveModal('stats-plots')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#064e3b', fontWeight: 600, textTransform: 'uppercase' }}>Total Plots</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 700, color: '#064e3b' }}>{plots.length}</p>
        </div>
        <div 
          style={{ 
            ...styles.card,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
          }}
          onClick={() => setActiveModal('stats-crops')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#064e3b', fontWeight: 600, textTransform: 'uppercase' }}>Active</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 700, color: '#064e3b' }}>{plots.filter((p: Plot) => p.status === 'In Culture').length}</p>
        </div>
        <div 
          style={{ 
            ...styles.card,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
          }}
          onClick={() => setActiveModal('stats-health')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#064e3b', fontWeight: 600, textTransform: 'uppercase' }}>HEALTH</p>
          <p style={{ margin: 0, fontSize: '36px', fontWeight: 700, color: '#064e3b' }}>{plots.length > 0 ? Math.round(plots.reduce((sum: number, p: Plot) => sum + p.healthScore, 0) / plots.length) : 0}%</p>
        </div>
        <div 
          style={{ 
            ...styles.card,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
          }}
          onClick={() => setActiveModal('stats-produits')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <p style={{ margin: '0 0 4px', fontSize: '14px', color: '#064e3b', fontWeight: 600, textTransform: 'uppercase' }}>Product repartition</p>
          {plots.length > 0 ? (
            <>
              {(() => {
                const cropDistribution: Record<string, number> = {};
                plots.forEach((p: Plot) => {
                  const cropType = p.crop || 'Unknown';
                  cropDistribution[cropType] = (cropDistribution[cropType] || 0) + 1;
                });
                const sortedCrops = Object.entries(cropDistribution).sort((a, b) => b[1] - a[1]);
                const topCrop = sortedCrops[0];
                return (
                  <>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#064e3b' }}>{topCrop[0]}</p>
                    <p style={{ margin: 0, fontSize: '14px', color: '#059669' }}>({topCrop[1]} plots)</p>
                  </>
                );
              })()}
            </>
          ) : (
            <p style={{ margin: 0, fontSize: '36px', fontWeight: 700, color: '#064e3b' }}>0</p>
          )}
        </div>
      </div>
      )}

      {/* Map Controls - Below Sort, Above Map - Only show in normal mode */}
      {!isFullscreen && (
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', borderRadius: '8px', padding: '4px' }}>
          <button 
            style={{ ...styles.viewBtn, background: view === 'grid' ? '#166534' : 'transparent', color: view === 'grid' ? 'white' : '#000000', boxShadow: view === 'grid' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 12px' }} 
            onClick={() => setView('grid')}
          >
            <Grid size={14} /> Grid
          </button>
          <button 
            style={{ ...styles.viewBtn, background: view === 'map' ? '#166534' : 'transparent', color: view === 'map' ? 'white' : '#000000', boxShadow: view === 'map' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 12px' }} 
            onClick={() => setView('map')}
          >
            <MapIcon size={14} /> Map
          </button>
        </div>
        <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', borderRadius: '8px', padding: '4px' }}>
          <button 
            style={{ ...styles.viewBtn, background: mapLayer === 'street' ? '#166534' : 'transparent', color: mapLayer === 'street' ? 'white' : '#000000', boxShadow: mapLayer === 'street' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 12px' }} 
            onClick={() => setMapLayer('street')}
          >
            <MapIcon size={14} /> Street
          </button>
          <button 
            style={{ ...styles.viewBtn, background: mapLayer === 'satellite' ? '#166534' : 'transparent', color: mapLayer === 'satellite' ? 'white' : '#000000', boxShadow: mapLayer === 'satellite' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', padding: '8px 12px' }} 
            onClick={() => setMapLayer('satellite')}
          >
            <Satellite size={14} /> Satellite
          </button>
        </div>
        <button
          onClick={handleFullscreenToggle}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            background: isFullscreen ? '#166534' : 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            cursor: 'pointer',
            color: isFullscreen ? 'white' : '#0f172a',
            fontWeight: 500,
            fontSize: '14px',
          }}
        >
          {isFullscreen ? <><Minimize2 size={14} /> Reduce</> : <><Maximize2 size={14} /> Fullscreen</>}
        </button>
        <button 
          onClick={() => { 
            if (!isDrawingMode && parcelCoords.length === 0) {
              // Start drawing mode
              setIsDrawingMode(true); 
              setView('map');
            } else if (isDrawingMode && parcelCoords.length > 0) {
              // Polygon drawn - validate and open form
              setIsDrawingValidated(true);
              setActiveModal('add_plot');
            } else if (isDrawingMode) {
              // Cancel drawing mode
              setIsDrawingMode(false);
              setIsEraserMode(false);
            }
            setView('map');
          }}
          style={{
            padding: '10px 20px',
            background: isDrawingMode ? '#1976D2' : '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            fontWeight: 600,
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
            transition: 'all 0.3s',
          }}
        >
          <Edit3 size={14} /> 
          {!isDrawingMode && parcelCoords.length === 0 && '✦ Draw a Plot'}
          {isDrawingMode && parcelCoords.length === 0 && '✦ Drawing...'}
          {isDrawingMode && parcelCoords.length > 0 && '✦ Finalize the plot'}
          {!isDrawingMode && parcelCoords.length > 0 && '✦ Draw a Plot'}
        </button>
        {/* Validate button - appears when in drawing mode with any points */}
        {isDrawingMode && parcelCoords.length > 0 && (
          <button
            onClick={() => {
              setIsDrawingValidated(true);
              setActiveModal('add_plot');
            }}
            style={{
              padding: '10px 20px',
              background: '#16a34a',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 600,
              boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
              transition: 'all 0.3s',
            }}
          >
            <Check size={14} /> ✅ Validate Plot
          </button>
        )}
        {isDrawingMode && (
          <>
            <button
              onClick={() => setIsEraserMode(!isEraserMode)}
              style={{
                padding: '8px 16px',
                background: isEraserMode ? '#dc2626' : 'white',
                color: isEraserMode ? 'white' : '#0f172a',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 500,
              }}
            >
              <Eraser size={14} /> {isEraserMode ? 'Eraser On' : 'Eraser'}
            </button>
            <button
              onClick={() => setParcelCoords(parcelCoords.slice(0, -1))}
              disabled={parcelCoords.length === 0}
              style={{
                padding: '8px 16px',
                background: 'white',
                color: '#0f172a',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: parcelCoords.length === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 500,
                opacity: parcelCoords.length === 0 ? 0.5 : 1,
              }}
            >
              <Undo2 size={14} /> ↺ Undo
            </button>
            <button
              onClick={() => { setParcelCoords([]); setParcelArea(0); setIsEraserMode(false); }}
              disabled={parcelCoords.length === 0}
              style={{
                padding: '8px 16px',
                background: '#fee2e2',
                color: '#dc2626',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                cursor: parcelCoords.length === 0 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 500,
                opacity: parcelCoords.length === 0 ? 0.5 : 1,
              }}
            >
              <Trash2 size={14} /> 🗑️ Clear
            </button>
          </>
        )}
        {/* Add Plot button REMOVED - integrated into Draw a Plot flow */}
      </div>
      )}

      {view === 'map' ? (
        <div style={{
          ...styles.mapContainer,
          position: isFullscreen ? 'fixed' : 'relative',
          top: isFullscreen ? 0 : 'auto',
          left: isFullscreen ? 0 : 'auto',
          right: isFullscreen ? 0 : 'auto',
          bottom: isFullscreen ? 0 : 'auto',
          width: isFullscreen ? '100vw' : '100%',
          height: isFullscreen ? '100vh' : '600px',
          borderRadius: isFullscreen ? 0 : '12px',
          border: isFullscreen ? 'none' : '1px solid #e2e8f0',
          marginTop: isFullscreen ? 0 : '0',
          marginLeft: isFullscreen ? 0 : '0',
          marginRight: isFullscreen ? 0 : '0',
          zIndex: isFullscreen ? 9998 : 'auto',
          transition: 'all 0.3s ease',
        }}>
          

          <MapContainer 
            center={selectedPlotCenter || mapCenter} 
            zoom={selectedPlotCenter ? 14 : 10} 
            style={{ height: '100%', width: '100%', cursor: isDrawingMode ? 'crosshair' : 'grab' }}
            ref={mapRef}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={mapLayer === 'satellite' 
                ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
              }
            />

            <MapController center={selectedPlotCenter || mapCenter} zoom={selectedPlotCenter ? 14 : undefined} isDrawingMode={isDrawingMode} />
            <MapInteractionController isDrawingMode={isDrawingMode} />
            {/* Draw Control - shows when drawing mode is enabled */}
            {isDrawingMode && (
              <DrawControl 
                isDrawingMode={isDrawingMode} 
                onDrawCreated={handleDrawCreated} 
              />
            )}
            {/* Plot polygons with crop colors */}
            {filteredPlots.filter((plot: Plot) => plot.polygonCoords && plot.polygonCoords.length > 0).map((plot: Plot) => (
              <Polygon
                key={`polygon-${plot.id}`}
                positions={plot.polygonCoords!}
                pathOptions={{
                  color: getCropColor(plot.crop),
                  fillColor: getCropColor(plot.crop),
                  fillOpacity: 0.4,
                  weight: 3
                }}
              >
                <Popup>
                  <div style={{ minWidth: '180px' }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 300 }}>{plot.farmerName} {plot.farmerSurname}</h3>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b' }}>ID: {plot.id}</p>
                    <p style={{ margin: '0 0 4px', fontSize: '14px' }}><strong>{plot.crop}</strong> ({plot.variety})</p>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b' }}>{plot.sizeHa} Ha</p>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: plot.status === 'In Culture' ? '#166534' : '#dc2626' }}>{plot.status}</p>
                    <p style={{ margin: '4px 0 0', fontSize: '11px', color: getCropColor(plot.crop), fontWeight: 500 }}>● {plot.crop}</p>
                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => { setEditingPlot(plot); setActiveModal('edit'); }}
                        style={{ padding: '4px 8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px', cursor: 'pointer', fontSize: '10px' }}
                      >Edit</button>
                      <button 
                        onClick={() => handleDeletePlot(plot.id)}
                        style={{ padding: '4px 8px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', cursor: 'pointer', fontSize: '10px', color: '#dc2626' }}
                      >Delete</button>
                    </div>
                  </div>
                </Popup>
              </Polygon>
            ))}
            {filteredPlots.map((plot: Plot) => (
              <Marker 
                key={plot.id} 
                position={[plot.coordinates.lat, plot.coordinates.lng]}
              >
                <Popup>
                  <div style={{ minWidth: '150px' }}>
                    <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 300 }}>{plot.farmerName} {plot.farmerSurname}</h3>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b' }}>ID: {plot.id}</p>
                    <p style={{ margin: '0 0 4px', fontSize: '14px' }}><strong>{plot.crop}</strong> ({plot.variety})</p>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b' }}>{plot.sizeHa} Ha</p>
                    <p style={{ margin: 0, fontSize: '12px', color: plot.status === 'In Culture' ? '#166534' : '#dc2626' }}>{plot.status}</p>
                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => { setEditingPlot(plot); setActiveModal('edit'); }}
                        style={{ padding: '4px 8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px', cursor: 'pointer', fontSize: '10px' }}
                      >Edit</button>
                      <button 
                        onClick={() => handleDeletePlot(plot.id)}
                        style={{ padding: '4px 8px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', cursor: 'pointer', fontSize: '10px', color: '#dc2626' }}
                      >Delete</button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
            
            {/* Draw polygon when in drawing mode or when parcel exists */}
            {parcelCoords.length > 0 && (
              <Polygon 
                positions={parcelCoords}
                pathOptions={{ 
                  color: selectedCropColor, 
                  fillColor: selectedCropColor, 
                  fillOpacity: 0.5,
                  weight: 4
                }}
                interactive={false}
              />
            )}
            
            {/* Click handler for drawing */}
            {isDrawingMode && (
              <MapClickHandler 
                onMapClick={(lat, lng) => {
                  console.log('Map clicked at:', lat, lng);
                  const newCoords: [number, number][] = [...parcelCoords, [lat, lng]];
                  console.log('New coords:', newCoords);
                  setParcelCoords(newCoords);
                  
                  // Calculate area if we have at least 3 points
                  if (newCoords.length >= 3) {
                    const area = calculateArea(newCoords);
                    setParcelArea(area);
                    console.log('Area calculated:', area);
                    
                    // Check if closing the polygon (clicking near start)
                    if (newCoords.length >= 4) {
                      const startPoint = newCoords[0];
                      const distance = Math.sqrt(
                        Math.pow(lat - startPoint[0], 2) + Math.pow(lng - startPoint[1], 2)
                      );
                      console.log('Distance to start:', distance);
                      
                      // If click is within ~0.01 degrees of start point, close polygon
                      if (distance < 0.01) {
                        setIsDrawingMode(false);
                        // Open add plot modal with parcel data
                        setActiveModal('add_plot');
                      }
                    }
                  }
                }}
              />
            )}
            
            {/* Click handler for eraser mode - removes last point of polygon */}
            {isEraserMode && parcelCoords.length > 0 && (
              <MapClickHandler 
                onMapClick={() => {
                  // Remove the last point when clicking in eraser mode (side by side)
                  if (parcelCoords.length > 0) {
                    const newCoords = parcelCoords.slice(0, -1);
                    setParcelCoords(newCoords);
                    // Recalculate area
                    if (newCoords.length >= 3) {
                      const area = calculateArea(newCoords);
                      setParcelArea(area);
                    } else {
                      setParcelArea(0);
                    }
                    // Exit eraser mode after removing a point
                    if (newCoords.length === 0) {
                      setIsEraserMode(false);
                    }
                  }
                }}
              />
            )}
          </MapContainer>
        </div>
      ) : view === '3d' ? (
        <div style={{ 
          ...styles.mapContainer, 
          background: '#0f172a', 
          padding: '20px',
          position: isFullscreen ? 'fixed' : 'relative',
          top: isFullscreen ? 0 : 'auto',
          left: isFullscreen ? 0 : 'auto',
          right: isFullscreen ? 0 : 'auto',
          bottom: isFullscreen ? 0 : 'auto',
          width: isFullscreen ? '100vw' : '100%',
          height: isFullscreen ? '100vh' : '600px',
          borderRadius: isFullscreen ? 0 : '12px',
          border: isFullscreen ? 'none' : '1px solid #e2e8f0',
          marginTop: isFullscreen ? 0 : '0',
          marginLeft: isFullscreen ? 0 : '0',
          marginRight: isFullscreen ? 0 : '0',
          zIndex: isFullscreen ? 9998 : 'auto',
        }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 300, color: 'white', marginBottom: '8px' }}>3D Terrain View</h2>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>Interactive 3D visualization of your agricultural plots</p>
          </div>
          
          {/* 3D Terrain iframe from public data */}
          <div style={{ height: 'calc(100% - 80px)', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155' }}>
            <iframe 
              src="/data/processed/terrain_3d_interactive.html" 
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="3D Terrain View"
            />
          </div>
          
          {/* Plot Statistics in 3D View */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '20px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid #334155' }}>
              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>Total Plots</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#22c55e' }}>{plots.length}</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid #334155' }}>
              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>Total Area</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#22c55e' }}>{plots.reduce((sum: number, p: Plot) => sum + p.sizeHa, 0).toFixed(1)} Ha</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid #334155' }}>
              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>In Culture</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#22c55e' }}>{plots.filter((p: Plot) => p.status === 'In Culture').length}</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid #334155' }}>
              <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>Avg Health</p>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#22c55e' }}>{plots.length > 0 ? Math.round(plots.reduce((sum: number, p: Plot) => sum + p.healthScore, 0) / plots.length) : 0}%</p>
            </div>
          </div>
        </div>
      ) : filteredPlots.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f8fafc', borderRadius: '16px', border: '2px dashed #e2e8f0' }}>
          <Layers size={48} color="#94a3b8" style={{ marginBottom: '16px' }} />
          <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 600, color: '#475569' }}>No plots found</h3>
          <p style={{ margin: 0, color: '#64748b' }}>Try adjusting your filters or add a new plot</p>
        </div>
      ) : (
        <PlotCardsGrid isFullscreen={isFullscreen}>
          {filteredPlots.map((plot: Plot) => (
            <div key={plot.id} style={{ position: 'relative' }}>
              <PlotCard
                farmerName={`${plot.farmerName} ${plot.farmerSurname}`}
                plotId={plot.id}
                crop={`${plot.crop} (${plot.variety})`}
                variety={plot.variety}
                area={plot.sizeHa}
                status={plot.status}
                healthScore={plot.healthScore}
                photoUrl={plot.photoUrl}
                onClick={() => { setEditingPlot(plot); setActiveModal('edit'); }}
              />
              <button 
                onClick={(e) => { e.stopPropagation(); handleDeletePlot(plot.id); }}
                style={{ position: 'absolute', top: '10px', right: '10px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#dc2626', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', zIndex: 10 }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </PlotCardsGrid>
      )}

      {/* Color Selector Popup - Shows after polygon is closed */}
      {showColorSelector && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, backdropFilter: 'blur(8px)' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.3)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
            borderRadius: '20px',
            maxWidth: '450px', 
            width: '90%',
            maxHeight: '80vh',
            overflow: 'hidden',
          }}>
            {/* Header */}
            <div style={{ 
              padding: '20px 24px', 
              borderBottom: '1px solid rgba(22,101,52,0.2)',
              background: 'linear-gradient(135deg, rgba(22,101,52,0.15) 0%, rgba(22,101,52,0.05) 100%)',
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px', color: '#166534' }}>Select Crop</h2>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Choose the crop type for your plot</p>
            </div>
            
            {/* Search */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input 
                  type="text" 
                  placeholder="Search for a crop..." 
                  value={cropSearchQuery}
                  onChange={(e) => setCropSearchQuery(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 12px 10px 36px', 
                    background: '#f8fafc', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px', 
                    fontSize: '14px', 
                    outline: 'none',
                  }} 
                />
              </div>
            </div>
            
            {/* Crop List */}
            <div style={{ 
              padding: '12px', 
              overflowY: 'auto', 
              maxHeight: '400px',
            }}>
              {CROP_DATABASE.filter(crop => 
                crop.name.toLowerCase().includes(cropSearchQuery.toLowerCase())
              ).map((crop) => (
                <div 
                  key={crop.name}
                  onClick={() => {
                    setSelectedCropColor(crop.color);
                    // Auto-select the crop in the form
                    setTimeout(() => {
                      const cropSelect = document.getElementById('add-crop') as HTMLSelectElement;
                      if (cropSelect) {
                        cropSelect.value = crop.name;
                      }
                    }, 100);
                  }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px',
                    padding: '12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    background: selectedCropColor === crop.color ? 'rgba(22,101,52,0.1)' : 'transparent',
                    border: selectedCropColor === crop.color ? '2px solid #166534' : '2px solid transparent',
                    marginBottom: '4px',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCropColor !== crop.color) {
                      e.currentTarget.style.background = '#f1f5f9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCropColor !== crop.color) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <div style={{ 
                    width: '36px', 
                    height: '36px', 
                    borderRadius: '8px', 
                    background: crop.color,
                    border: '2px solid rgba(0,0,0,0.1)',
                    flexShrink: 0,
                  }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: '#0f172a' }}>{crop.name}</div>
                  </div>
                  <div style={{ 
                    fontSize: '11px', 
                    color: '#64748b',
                    background: '#f1f5f9',
                    padding: '2px 8px',
                    borderRadius: '4px',
                  }}>
                    {crop.category}
                  </div>
                  {selectedCropColor === crop.color && (
                    <Check size={18} color="#166534" />
                  )}
                </div>
              ))}
            </div>
            
            {/* Actions */}
            <div style={{ 
              padding: '16px 20px', 
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '12px',
            }}>
              <button 
                onClick={() => {
                  setShowColorSelector(false);
                  setIsDrawingValidated(false);
                  setParcelCoords([]);
                  setParcelArea(0);
                }}
                style={{ 
                  flex: 1,
                  padding: '12px',
                  background: '#f1f5f9',
                  color: '#64748b',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setShowColorSelector(false);
                  setActiveModal('add_plot');
                }}
                style={{ 
                  flex: 1,
                  padding: '12px',
                  background: '#166534',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <Check size={16} /> Validate
              </button>
            </div>
            
            {/* Preview */}
            <div style={{ 
              padding: '12px 20px 20px',
              textAlign: 'center',
            }}>
              <div style={{ 
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f8fafc',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '12px',
                color: '#64748b',
              }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  borderRadius: '50%', 
                  background: selectedCropColor,
                }} />
                Aperçu: {parcelArea.toFixed(2)} Ha
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Plot Modal - Shows after drawing is validated */}
      {(activeModal === 'add_plot' || isDrawingValidated) && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(10px)' }} onClick={() => { setActiveModal('none'); setIsDrawingValidated(false); setIsDrawingMode(false); setParcelCoords([]); }}>
          {/* Liquid Glass Modal */}
          <div 
            style={{ 
              background: 'linear-gradient(135deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.1) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.3)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
              borderRadius: '24px',
              maxWidth: '800px', 
              width: '90%',
              maxHeight: '85vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ 
              padding: '24px 28px 20px', 
              borderBottom: '1px solid rgba(255,255,255,0.15)',
              background: 'linear-gradient(135deg, rgba(22,101,52,0.3) 0%, rgba(22,101,52,0.1) 100%)',
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              flexShrink: 0,
            }}>
              <h2 style={{ fontSize: '22px', fontWeight: 300, margin: 0, color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>CRÉATION DE PARCELLE - Polygone validé ✓</h2>
              <button 
                onClick={() => { 
                  setActiveModal('none'); 
                  setIsDrawingValidated(false); 
                  setIsDrawingMode(false);
                  setParcelCoords([]);
                  setParcelArea(0);
                }} 
                style={{ 
                  background: 'rgba(255,255,255,0.15)', 
                  border: 'none', 
                  borderRadius: '50%', 
                  width: '36px', 
                  height: '36px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <X size={18} color="white" />
              </button>
            </div>
            
            {/* Scrollable Form Content */}
            <div style={{ 
              padding: '24px 28px 20px', 
              overflowY: 'auto',
              maxHeight: 'calc(85vh - 80px)',
              flex: 1,
            }} className="custom-scrollbar">
              {/* Form Fields with Liquid Glass Effect */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>First Name</label>
                  <input type="text" placeholder="First name" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-farmerName" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Last Name</label>
                  <input type="text" placeholder="Last name" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-farmerSurname" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Plot ID</label>
                  <input type="text" placeholder="PL-XXXX" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-plotId" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone</label>
                  <input type="tel" placeholder="+251..." style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-phone" />
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fayda ID</label>
                <input type="text" placeholder="Fayda ID" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-faydaId" />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Size (Ha)</label>
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} 
                    id="add-sizeHa" 
                    defaultValue={parcelArea > 0 ? parcelArea.toFixed(2) : ''}
                  />
                  {parcelArea > 0 && (
                    <p style={{ fontSize: '12px', color: '#4ade80', margin: '4px 0 0', fontWeight: 300 }}>
                      ✓ Parcel area calculated from map: {parcelArea.toFixed(2)} Ha
                    </p>
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Crop</label>
                  <select style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-crop">
                    {AGRICULTURAL_PRODUCTS.map((product) => (
                      <option key={product.name} value={product.name} style={{ color: '#000' }}>{product.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Variety</label>
                  <input type="text" placeholder="Variety" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-variety" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</label>
                  <select style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-status">
                    <option value="Preparation" style={{ color: '#000' }}>Preparation</option>
                    <option value="In Culture" style={{ color: '#000' }}>In Culture</option>
                    <option value="Harvested" style={{ color: '#000' }}>Harvested</option>
                    <option value="Fallow" style={{ color: '#000' }}>Fallow</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Location Name</label>
                <input type="text" placeholder="Location name" style={{ width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '10px', fontSize: '14px', color: '#fff', outline: 'none', transition: 'all 0.2s ease', backdropFilter: 'blur(10px)' }} id="add-locationName" />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Photo</label>
                <div 
                  style={{ 
                    border: '2px dashed rgba(255,255,255,0.3)', 
                    borderRadius: '10px', 
                    padding: '16px', 
                    textAlign: 'center',
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {newPlotPhoto ? (
                    <div style={{ position: 'relative', marginBottom: '12px' }}>
                      <img src={newPlotPhoto} alt="Plot" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px' }} />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setNewPlotPhoto(''); }}
                        style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ marginBottom: '12px' }}>
                      <Camera size={32} color="rgba(255,255,255,0.6)" style={{ marginBottom: '8px' }} />
                      <p style={{ margin: 0, fontSize: '14px', color: 'rgba(255,255,255,0.7)', fontWeight: 300 }}>No photo selected</p>
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                     <button
                        onClick={() => cameraInputRef.current?.click()}
                        style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px', color: 'white', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                     >
                        <Camera size={14} /> Take Photo
                     </button>
                     <button
                        onClick={() => fileInputRef.current?.click()}
                        style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px', color: 'white', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                     >
                        <Upload size={14} /> Upload/Select
                     </button>
                  </div>

                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setNewPlotPhoto(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment"
                    ref={cameraInputRef} 
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setNewPlotPhoto(reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Additional Photos Section */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'rgba(255,255,255,0.85)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Additional Photos (max 10)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '8px' }}>
                  {additionalPhotos.map((photo, idx) => (
                    <div key={idx} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden' }}>
                      <img src={photo} alt={`Additional ${idx + 1}`} style={{ width: '100%', height: '80px', objectFit: 'cover' }} />
                      <button 
                        onClick={() => setAdditionalPhotos(additionalPhotos.filter((_, i) => i !== idx))}
                        style={{ position: 'absolute', top: '2px', right: '2px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {additionalPhotos.length < 10 && (
                    <div 
                      onClick={() => document.getElementById('additional-photo-input')?.click()}
                      style={{ 
                        border: '2px dashed rgba(255,255,255,0.3)', 
                        borderRadius: '8px', 
                        padding: '16px', 
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Camera size={24} color="rgba(255,255,255,0.6)" />
                    </div>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>Uploaded: {additionalPhotos.length}/10 photos</p>
                <input 
                  id="additional-photo-input"
                  type="file" 
                  accept="image/*" 
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files) {
                      const remainingSlots = 10 - additionalPhotos.length;
                      const filesToProcess = Array.from(files).slice(0, remainingSlots);
                      filesToProcess.forEach(file => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setAdditionalPhotos([...additionalPhotos, reader.result as string]);
                        };
                        reader.readAsDataURL(file);
                      });
                    }
                  }}
                />
              </div>

              {/* Health Criteria Scoring Section */}
            <div style={{ marginBottom: '16px' }}>
              <button 
                type="button"
                onClick={() => setShowHealthScoring(!showHealthScoring)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  width: '100%',
                  padding: '12px 16px',
                  background: showHealthScoring ? '#166534' : '#f8fafc',
                  color: showHealthScoring ? 'white' : '#166534',
                  border: '2px solid #166534',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: showHealthScoring ? '12px' : '0',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{ fontSize: '18px' }}>{showHealthScoring ? '▼' : '▶'}</span>
                {showHealthScoring ? 'Hide' : 'Evaluate'} Health Status (20 Questions)
                {!showHealthScoring && (
                  <span style={{ 
                    marginLeft: 'auto', 
                    background: '#166534', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: '20px',
                    fontSize: '16px',
                    fontWeight: 700
                  }}>
                    {checklistScore}%
                  </span>
                )}
              </button>
              
              {showHealthScoring && (
                <div style={{ 
                  padding: '16px', 
                  background: '#f8fafc', 
                  borderRadius: '12px',
                  border: '2px solid #166534'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#166534' }}>
                      Check applicable boxes (each box = +5%)
                    </h4>
                    <div style={{ 
                      background: '#166534', 
                      color: 'white', 
                      padding: '8px 16px', 
                      borderRadius: '20px',
                      fontSize: '18px',
                      fontWeight: 700
                    }}>
                      Total: {checklistScore}%
                    </div>
                  </div>
                  
                  {/* 20 Checkbox Questions organized by category */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    {/* Category 1: État des Plantes */}
                    <div style={{ background: 'white', padding: '12px', borderRadius: '8px' }}>
                      <h5 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 600, color: '#166534' }}>🌿 Plant Health</h5>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.leavesGreen} onChange={(e) => setHealthChecklist({...healthChecklist, leavesGreen: e.target.checked})} style={{ marginTop: '2px', accentColor: '#166534' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are leaves green?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Detect nitrogen deficiency</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.plantsUniformSize} onChange={(e) => setHealthChecklist({...healthChecklist, plantsUniformSize: e.target.checked})} style={{ marginTop: '2px', accentColor: '#166534' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are plants uniform in size?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Identify soil heterogeneity</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.leavesFirm} onChange={(e) => setHealthChecklist({...healthChecklist, leavesFirm: e.target.checked})} style={{ marginTop: '2px', accentColor: '#166534' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are leaves firm?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Assess turgor pressure</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.flowersFruitsVisible} onChange={(e) => setHealthChecklist({...healthChecklist, flowersFruitsVisible: e.target.checked})} style={{ marginTop: '2px', accentColor: '#166534' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are flowers or fruits visible?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Validate growth cycle</p></div>
                      </label>
                    </div>
                    {/* Category 2: Menaces */}
                    <div style={{ background: 'white', padding: '12px', borderRadius: '8px' }}>
                      <h5 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>🐛 Threats</h5>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.holesInLeaves} onChange={(e) => setHealthChecklist({...healthChecklist, holesInLeaves: e.target.checked})} style={{ marginTop: '2px', accentColor: '#dc2626' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are there holes in leaves?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Report insect attack</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.spotsOrPowder} onChange={(e) => setHealthChecklist({...healthChecklist, spotsOrPowder: e.target.checked})} style={{ marginTop: '2px', accentColor: '#dc2626' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are there spots or powder?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Fungal infection alert</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.spiderWebsNests} onChange={(e) => setHealthChecklist({...healthChecklist, spiderWebsNests: e.target.checked})} style={{ marginTop: '2px', accentColor: '#dc2626' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are there spider webs or nests?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Detect infestation</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.animalsEatingPlants} onChange={(e) => setHealthChecklist({...healthChecklist, animalsEatingPlants: e.target.checked})} style={{ marginTop: '2px', accentColor: '#dc2626' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are plants being eaten?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Check perimeter security</p></div>
                      </label>
                    </div>
                    {/* Category 3: Eau & Sol */}
                    <div style={{ background: 'white', padding: '12px', borderRadius: '8px' }}>
                      <h5 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 600, color: '#0284c7' }}>💧 Water & Soil</h5>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.soilMoist5cm} onChange={(e) => setHealthChecklist({...healthChecklist, soilMoist5cm: e.target.checked})} style={{ marginTop: '2px', accentColor: '#0284c7' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is soil moist at 5cm?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Check root access to water</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.soilDarkColor} onChange={(e) => setHealthChecklist({...healthChecklist, soilDarkColor: e.target.checked})} style={{ marginTop: '2px', accentColor: '#0284c7' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is soil dark in color?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Organic matter indicator</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.cracksInSoil} onChange={(e) => setHealthChecklist({...healthChecklist, cracksInSoil: e.target.checked})} style={{ marginTop: '2px', accentColor: '#0284c7' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are there cracks in the soil?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Report water stress</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.waterPooling} onChange={(e) => setHealthChecklist({...healthChecklist, waterPooling: e.target.checked})} style={{ marginTop: '2px', accentColor: '#0284c7' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is water pooling in places?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Identify asphyxiation risk</p></div>
                      </label>
                    </div>
                    {/* Category 4: Entretien */}
                    <div style={{ background: 'white', padding: '12px', borderRadius: '8px' }}>
                      <h5 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 600, color: '#7c3aed' }}>🧹 Maintenance</h5>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.noWeedsBetweenRows} onChange={(e) => setHealthChecklist({...healthChecklist, noWeedsBetweenRows: e.target.checked})} style={{ marginTop: '2px', accentColor: '#7c3aed' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is ground between rows clean?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Check weed control</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.weedsNotTallerThanCrop} onChange={(e) => setHealthChecklist({...healthChecklist, weedsNotTallerThanCrop: e.target.checked})} style={{ marginTop: '2px', accentColor: '#7c3aed' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are weeds controlled?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Loss of control alert</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.noDebrisInField} onChange={(e) => setHealthChecklist({...healthChecklist, noDebrisInField: e.target.checked})} style={{ marginTop: '2px', accentColor: '#7c3aed' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is there debris in the field?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Prevent contamination</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.supportsNetsInPlace} onChange={(e) => setHealthChecklist({...healthChecklist, supportsNetsInPlace: e.target.checked})} style={{ marginTop: '2px', accentColor: '#7c3aed' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Are supports or nets in place?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Ensure support against wind</p></div>
                      </label>
                    </div>
                    {/* Category 5: Infrastructure */}
                    <div style={{ background: 'white', padding: '12px', borderRadius: '8px' }}>
                      <h5 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 600, color: '#64748b' }}>🏗️ Infrastructure</h5>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.fenceIntact} onChange={(e) => setHealthChecklist({...healthChecklist, fenceIntact: e.target.checked})} style={{ marginTop: '2px', accentColor: '#64748b' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is the fence intact?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Ensure physical security</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.accessRoadAccessible} onChange={(e) => setHealthChecklist({...healthChecklist, accessRoadAccessible: e.target.checked})} style={{ marginTop: '2px', accentColor: '#64748b' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is the access road passable?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Ensure truck access</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.irrigationNotLeaking} onChange={(e) => setHealthChecklist({...healthChecklist, irrigationNotLeaking: e.target.checked})} style={{ marginTop: '2px', accentColor: '#64748b' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is the irrigation system leaking?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Reduce water waste</p></div>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={healthChecklist.signReadable} onChange={(e) => setHealthChecklist({...healthChecklist, signReadable: e.target.checked})} style={{ marginTop: '2px', accentColor: '#64748b' }} />
                        <div><span style={{ fontSize: '11px', fontWeight: 500, color: '#0f172a' }}>Is the ID sign readable?</span><p style={{ margin: '2px 0 0', fontSize: '10px', color: '#64748b' }}>Avoid data errors</p></div>
                      </label>
                    </div>
                  </div>
                  
                  {/* Reset Button */}
                  <button 
                    type="button"
                    onClick={() => setHealthChecklist(getDefaultChecklist())}
                    style={{ 
                      marginTop: '12px', 
                      padding: '8px 16px', 
                      background: '#64748b', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 300
                    }}
                  >
                    Reset All
                  </button>
                </div>
              )}
            </div>
            
            {/* EUDR Questionnaire Section */}
            <div style={{ marginBottom: '16px' }}>
              <button 
                type="button"
                onClick={() => setShowEUDRScoring(!showEUDRScoring)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  width: '100%',
                  padding: '12px 16px',
                  background: showEUDRScoring ? '#7c3aed' : '#f8fafc',
                  color: showEUDRScoring ? 'white' : '#7c3aed',
                  border: '2px solid #7c3aed',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: showEUDRScoring ? '12px' : '0',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{ fontSize: '18px' }}>{showEUDRScoring ? '▼' : '▶'}</span>
                {showEUDRScoring ? 'Hide' : 'Evaluate'} EUDR Compliance (10 Questions)
                {!showEUDRScoring && (
                  <span style={{ 
                    marginLeft: 'auto', 
                    background: eudrScore >= 70 ? '#22c55e' : eudrScore >= 50 ? '#eab308' : '#dc2626', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: '20px',
                    fontSize: '16px',
                    fontWeight: 700
                  }}>
                    {eudrScore}%
                  </span>
                )}
              </button>
              
              {showEUDRScoring && (
                <div style={{ 
                  padding: '16px', 
                  background: '#f8fafc', 
                  borderRadius: '12px',
                  border: '2px solid #7c3aed'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#7c3aed' }}>
                      EUDR Compliance Assessment (Yes = Compliant)
                    </h4>
                    <div style={{ 
                      background: eudrScore >= 70 ? '#22c55e' : eudrScore >= 50 ? '#eab308' : '#dc2626', 
                      color: 'white', 
                      padding: '8px 16px', 
                      borderRadius: '20px',
                      fontSize: '18px',
                      fontWeight: 700
                    }}>
                      Score: {eudrScore}%
                    </div>
                  </div>
                  
                  {/* EUDR Questions */}
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {EUDR_QUESTIONS.map((q, idx) => (
                      <div key={q.id} style={{ 
                        background: 'white', 
                        padding: '12px', 
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}>
                        <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                          <input 
                            type="checkbox" 
                            checked={Object.values(eudrChecklist)[idx]} 
                            onChange={(e) => {
                              const newEudr = { ...eudrChecklist };
                              (newEudr as any)[Object.keys(eudrChecklist)[idx]] = e.target.checked;
                              setEudrChecklist(newEudr);
                            }}
                            style={{ marginTop: '4px', accentColor: '#7c3aed' }} 
                          />
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{q.id}. {q.question}</span>
                          </div>
                          <span style={{ 
                            fontSize: '10px', 
                            padding: '2px 8px', 
                            borderRadius: '4px',
                            background: '#f1f5f9',
                            color: '#64748b',
                          }}>
                            {q.category}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                  
                  {/* Reset Button */}
                  <button 
                    type="button"
                    onClick={() => setEudrChecklist(getDefaultEUDRChecklist())}
                    style={{ 
                      marginTop: '12px', 
                      padding: '8px 16px', 
                      background: '#64748b', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 300
                    }}
                  >
                    Reset EUDR
                  </button>
                </div>
              )}
            </div>
            
            {/* New Health Questionnaire (10 Questions) */}
            <div style={{ marginBottom: '16px' }}>
              <button 
                type="button"
                onClick={() => setShowNewHealthQuestionnaire(!showNewHealthQuestionnaire)}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  width: '100%',
                  padding: '12px 16px',
                  background: showNewHealthQuestionnaire ? '#0ea5e9' : '#f8fafc',
                  color: showNewHealthQuestionnaire ? 'white' : '#0ea5e9',
                  border: '2px solid #0ea5e9',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: showNewHealthQuestionnaire ? '12px' : '0',
                  transition: 'all 0.2s ease'
                }}
              >
                <span style={{ fontSize: '18px' }}>{showNewHealthQuestionnaire ? '▼' : '▶'}</span>
                {showNewHealthQuestionnaire ? 'Hide' : 'Evaluate'} Health Questionnaire (10 Questions)
                {!showNewHealthQuestionnaire && (
                  <span style={{ 
                    marginLeft: 'auto', 
                    background: '#0ea5e9', 
                    color: 'white', 
                    padding: '4px 12px', 
                    borderRadius: '20px',
                    fontSize: '16px',
                    fontWeight: 700
                  }}>
                    {healthQuestionnaireScore}%
                  </span>
                )}
              </button>
              
              {showNewHealthQuestionnaire && (
                <div style={{ 
                  padding: '16px', 
                  background: '#f8fafc', 
                  borderRadius: '12px',
                  border: '2px solid #0ea5e9'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 500, color: '#0ea5e9' }}>
                      Health Assessment (Answer Yes for Good)
                    </h4>
                    <div style={{ 
                      background: '#0ea5e9', 
                      color: 'white', 
                      padding: '8px 16px', 
                      borderRadius: '20px',
                      fontSize: '18px',
                      fontWeight: 700
                    }}>
                      Score: {healthQuestionnaireScore}%
                    </div>
                  </div>
                  
                  {/* Health Questions */}
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {HEALTH_QUESTIONS.map((q, idx) => (
                      <div key={q.id} style={{ 
                        background: 'white', 
                        padding: '12px', 
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}>
                        {idx < 9 ? (
                          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                            <input 
                              type="checkbox" 
                              checked={(healthQuestionnaire as any)[Object.keys(healthQuestionnaire)[idx]]} 
                              onChange={(e) => {
                                const newHealth = { ...healthQuestionnaire };
                                (newHealth as any)[Object.keys(healthQuestionnaire)[idx]] = e.target.checked;
                                setHealthQuestionnaire(newHealth);
                              }}
                              style={{ marginTop: '4px', accentColor: '#0ea5e9' }} 
                            />
                            <div style={{ flex: 1 }}>
                              <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{q.id}. {q.question}</span>
                            </div>
                          </label>
                        ) : (
                          <div>
                            <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{q.id}. {q.question}</span>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                              <button
                                onClick={() => setHealthQuestionnaire({...healthQuestionnaire, generalCondition: true})}
                                style={{
                                  padding: '8px 16px',
                                  background: healthQuestionnaire.generalCondition === true ? '#0ea5e9' : 'white',
                                  color: healthQuestionnaire.generalCondition === true ? 'white' : '#64748b',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                }}
                              >
                                Yes
                              </button>
                              <button
                                onClick={() => setHealthQuestionnaire({...healthQuestionnaire, generalCondition: false})}
                                style={{
                                  padding: '8px 16px',
                                  background: healthQuestionnaire.generalCondition === false ? '#0ea5e9' : 'white',
                                  color: healthQuestionnaire.generalCondition === false ? 'white' : '#64748b',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                }}
                              >
                                No
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {/* Reset Button */}
                  <button 
                    type="button"
                    onClick={() => setHealthQuestionnaire(getDefaultHealthQuestionnaire())}
                    style={{ 
                      marginTop: '12px', 
                      padding: '8px 16px', 
                      background: '#64748b', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 300
                    }}
                  >
                    Reset Health
                  </button>
                </div>
              )}
            </div>
            
            {/* Parcel Preview Section */}
            {parcelCoords.length > 0 && (
              <div style={{ marginBottom: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '2px solid #166534' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 300, color: '#166534', marginBottom: '8px', textTransform: 'uppercase' }}>Parcel Preview</label>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: 300, color: '#0f172a' }}>{parcelArea.toFixed(2)} Ha</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 300 }}>Measured Area</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 300, color: '#0f172a' }}>{parcelCoords.length} corners</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 300 }}>Polygon Points</p>
                  </div>
                </div>
                <button 
                  onClick={() => { setParcelCoords([]); setParcelArea(0); }}
                  style={{ marginTop: '12px', padding: '8px 12px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 300 }}
                >
                  Clear Parcel
                </button>
              </div>
            )}
            
            <button 
              onClick={() => {
                // Form Validation
                const plotId = (document.getElementById('add-plotId') as HTMLInputElement)?.value;
                const firstName = (document.getElementById('add-farmerName') as HTMLInputElement)?.value;
                const lastName = (document.getElementById('add-farmerSurname') as HTMLInputElement)?.value;
                const phone = (document.getElementById('add-phone') as HTMLInputElement)?.value;
                const sizeValue = parseFloat((document.getElementById('add-sizeHa') as HTMLInputElement)?.value) || 0;
                const cropValue = (document.getElementById('add-crop') as HTMLSelectElement)?.value || '';
                
                // Validation: Check required fields
                if (!firstName || !lastName || !cropValue) {
                  alert('Please fill in all required fields: First Name, Last Name, and Crop');
                  return;
                }
                
                // Validation: Check PLOT ID uniqueness
                if (plotId && plots.some(p => p.id === plotId)) {
                  alert('This Plot ID already exists. Please use a unique Plot ID.');
                  return;
                }
                
                // Validation: Phone format (Ethiopian format +251XXXXXXXXX)
                if (phone && !/^\+251\d{9}$/.test(phone) && !/^\d{9}$/.test(phone)) {
                  alert('Please enter a valid Ethiopian phone number (9 digits, with or without +251)');
                  return;
                }
                
                // Validation: Size must be positive
                const finalSize = sizeValue > 0 ? sizeValue : parcelArea;
                if (finalSize <= 0) {
                  alert('Please enter a valid plot size');
                  return;
                }
                
                // Calculate final scores - use new health questionnaire if answered, otherwise use checklist
                const finalHealthScore = showNewHealthQuestionnaire ? healthQuestionnaireScore : checklistScore;
                
                const newPlot = {
                  id: plotId || `PL-${Date.now()}`,
                  farmerName: firstName,
                  farmerSurname: lastName,
                  phone: phone || '',
                  faydaId: (document.getElementById('add-faydaId') as HTMLInputElement)?.value || '',
                  sizeHa: finalSize,
                  crop: cropValue,
                  variety: (document.getElementById('add-variety') as HTMLInputElement)?.value || '',
                  status: (document.getElementById('add-status') as HTMLSelectElement)?.value || 'Preparation',
                  locationName: (document.getElementById('add-locationName') as HTMLInputElement)?.value || '',
                  photoUrl: newPlotPhoto,
                  photos: additionalPhotos,
                  polygonCoords: parcelCoords.length > 0 ? parcelCoords : undefined,
                  coordinates: parcelCoords.length > 0 
                    ? { lat: parcelCoords[0][0], lng: parcelCoords[0][1] }
                    : { lat: 9.145, lng: 40.489 },
                  elevation: 0,
                  slope: 'N/A',
                  soilType: 'N/A',
                  boundaryPath: '',
                  plantDate: '',
                  harvestDateEst: '',
                  healthScore: finalHealthScore,
                  healthChecklist: healthChecklist,
                  healthQuestionnaire: showNewHealthQuestionnaire ? healthQuestionnaire : undefined,
                  eudrScore: eudrScore,
                  eudrChecklist: eudrChecklist,
                  membershipStatus: 'Active',
                  objective: '',
                  activities: [],
                  financials: { inputCosts: 0, laborCosts: 0, machineryCosts: 0, otherCosts: 0, projectedYield: 0, marketPrice: 0 },
                };
                console.log('New plot added:', newPlot);
                alert(`Plot added successfully!\nHealth Score: ${finalHealthScore}%\nEUDR Score: ${eudrScore}%`);
                // Call callback to add plot to parent state
                if (onPlotAdd) {
                  onPlotAdd(newPlot);
                } else {
                  // Fallback: dispatch custom event for standalone usage
                  window.dispatchEvent(new CustomEvent('plotAdded', { detail: newPlot }));
                }
                // Clear local state after saving
                setActiveModal('none');
                setIsDrawingMode(false);
                setIsDrawingValidated(false);
                setIsEraserMode(false);
                setShowColorSelector(false);
                setSelectedCropColor('#22c55e');
                setCropSearchQuery('');
                setNewPlotPhoto('');
                setAdditionalPhotos([]);
                setParcelCoords([]);
                setParcelArea(0);
                // Reset health criteria
                setHealthChecklist(getDefaultChecklist());
                setEudrChecklist(getDefaultEUDRChecklist());
                setHealthQuestionnaire(getDefaultHealthQuestionnaire());
                setShowHealthScoring(false);
                setShowEUDRScoring(false);
                setShowNewHealthQuestionnaire(false);
              }} 
              style={{ ...styles.primaryBtn, width: '100%', justifyContent: 'center', marginBottom: '12px' }}
            >
              <Plus size={16} /> Save
            </button>
            <button onClick={() => { 
              setActiveModal('none'); 
              setIsDrawingValidated(false); 
              setIsDrawingMode(false);
              setShowColorSelector(false);
              setSelectedCropColor('#22c55e');
              setCropSearchQuery('');
              setParcelCoords([]);
              setParcelArea(0);
              setEudrChecklist(getDefaultEUDRChecklist());
              setHealthQuestionnaire(getDefaultHealthQuestionnaire());
            }} style={{ width: '100%', padding: '12px', background: 'white', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 300, cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}

      {activeModal === 'edit' && editingPlot && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => { setActiveModal('none'); setEditingPlot(null); }}>
          <div style={{ background: 'white', padding: '32px', borderRadius: '16px', maxWidth: '500px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 300, margin: 0 }}>Edit Plot</h2>
              <button onClick={() => { setActiveModal('none'); setEditingPlot(null); }} style={styles.iconButton}><X size={20} /></button>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>First Name</label>
                <input type="text" defaultValue={editingPlot.farmerName} style={styles.customInput} id="edit-farmerName" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Last Name</label>
                <input type="text" defaultValue={editingPlot.farmerSurname} style={styles.customInput} id="edit-farmerSurname" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Plot ID</label>
                <input type="text" defaultValue={editingPlot.id} disabled style={{ ...styles.customInput, background: '#f1f5f9' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Phone</label>
                <input type="tel" defaultValue={editingPlot.phone} style={styles.customInput} id="edit-phone" />
              </div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={styles.label}>Fayda ID</label>
              <input type="text" defaultValue={editingPlot.faydaId} style={styles.customInput} id="edit-faydaId" />
            </div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Size (Ha)</label>
                <input type="number" defaultValue={editingPlot.sizeHa} style={styles.customInput} id="edit-sizeHa" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Crop</label>
                <select defaultValue={editingPlot.crop} style={styles.customInput} id="edit-crop">
                  {AGRICULTURAL_PRODUCTS.map((product) => (
                    <option key={product.name} value={product.name}>{product.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Variety</label>
                <input type="text" defaultValue={editingPlot.variety} style={styles.customInput} id="edit-variety" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Status</label>
                <select defaultValue={editingPlot.status} style={styles.customInput} id="edit-status">
                  <option value="Preparation">Preparation</option>
                  <option value="In Culture">In Culture</option>
                  <option value="Harvested">Harvested</option>
                  <option value="Fallow">Fallow</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={styles.label}>Location Name</label>
              <input type="text" defaultValue={editingPlot.locationName} style={styles.customInput} id="edit-locationName" />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={styles.label}>Photo</label>
              <div 
                style={{ 
                  border: '2px dashed #e2e8f0', 
                  borderRadius: '10px', 
                  padding: '16px', 
                  textAlign: 'center',
                  background: '#f8fafc'
                }}
              >
                {editPlotPhoto ? (
                  <div style={{ position: 'relative', marginBottom: '12px' }}>
                    <img src={editPlotPhoto} alt="Plot" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px' }} />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditPlotPhoto(''); }}
                      style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ marginBottom: '12px' }}>
                    <Camera size={32} color="#94a3b8" style={{ marginBottom: '8px' }} />
                    <p style={{ margin: 0, fontSize: '14px', color: '#64748b', fontWeight: 300 }}>No photo selected</p>
                  </div>
                )}
                
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                   <button
                      onClick={() => editCameraInputRef.current?.click()}
                      style={{ padding: '8px 12px', background: '#e2e8f0', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#475569', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                   >
                      <Camera size={14} /> Take Photo
                   </button>
                   <button
                      onClick={() => editFileInputRef.current?.click()}
                      style={{ padding: '8px 12px', background: '#e2e8f0', border: '1px solid #cbd5e1', borderRadius: '6px', color: '#475569', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                   >
                      <Upload size={14} /> Upload/Select
                   </button>
                </div>

                <input 
                  type="file" 
                  accept="image/*" 
                  ref={editFileInputRef} 
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setEditPlotPhoto(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment"
                  ref={editCameraInputRef} 
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setEditPlotPhoto(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </div>
            </div>
            <button 
              onClick={() => {
                const updatedPlot = {
                  ...editingPlot,
                  farmerName: (document.getElementById('edit-farmerName') as HTMLInputElement)?.value || editingPlot.farmerName,
                  farmerSurname: (document.getElementById('edit-farmerSurname') as HTMLInputElement)?.value || editingPlot.farmerSurname,
                  phone: (document.getElementById('edit-phone') as HTMLInputElement)?.value || editingPlot.phone,
                  faydaId: (document.getElementById('edit-faydaId') as HTMLInputElement)?.value || editingPlot.faydaId,
                  sizeHa: parseFloat((document.getElementById('edit-sizeHa') as HTMLInputElement)?.value) || editingPlot.sizeHa,
                  crop: (document.getElementById('edit-crop') as HTMLSelectElement)?.value || editingPlot.crop,
                  variety: (document.getElementById('edit-variety') as HTMLInputElement)?.value || editingPlot.variety,
                  status: (document.getElementById('edit-status') as HTMLSelectElement)?.value || editingPlot.status,
                  locationName: (document.getElementById('edit-locationName') as HTMLInputElement)?.value || editingPlot.locationName,
                  photoUrl: editPlotPhoto,
                };
                if (onPlotUpdate) {
                  onPlotUpdate(updatedPlot);
                }
                console.log('Plot updated:', updatedPlot);
                alert('Plot updated successfully!');
                setActiveModal('none');
                setEditingPlot(null);
              }} 
              style={{ ...styles.primaryBtn, width: '100%', justifyContent: 'center', marginBottom: '12px' }}
            >
              <Edit3 size={16} /> Save Changes
            </button>
            <button onClick={() => { setActiveModal('none'); setEditingPlot(null); }} style={{ width: '100%', padding: '12px', background: 'white', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 300, cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {activeModal === 'stats-plots' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveModal('none')}>
          <div style={{ background: 'white', padding: '32px', borderRadius: '16px', maxWidth: '600px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 300, margin: 0 }}>All Plots</h2>
              <button onClick={() => setActiveModal('none')} style={styles.iconButton}><X size={20} /></button>
            </div>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {groupedPlotsArray.map((group: Plot[], index: number) => (
                <div 
                  key={index}
                  style={{ 
                    padding: '16px', 
                    borderBottom: '1px solid #e2e8f0', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                    background: group.length > 1 ? '#f0fdf4' : 'transparent',
                  }}
                  onClick={() => {
                    setSelectedPlotCenter([group[0].coordinates.lat, group[0].coordinates.lng]);
                    setView('map');
                    setActiveModal('none');
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={(e) => e.currentTarget.style.background = group.length > 1 ? '#f0fdf4' : 'transparent'}
                >
                  <div>
                    <p style={{ margin: 0, fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {group[0].farmerName} {group[0].farmerSurname}
                      {group.length > 1 && <span style={{ background: '#166534', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '10px', fontWeight: 700 }}>{group.length} plots</span>}
                    </p>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>{group[0].faydaId} - {group[0].phone}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: 300 }}>{group.length} {group.length === 1 ? 'plot' : 'plots'}</p>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>{group.reduce((sum, p) => sum + p.sizeHa, 0).toFixed(1)} Ha total</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'stats-crops' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveModal('none')}>
          <div style={{ background: 'white', padding: '32px', borderRadius: '16px', maxWidth: '500px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 300, margin: 0 }}>Active Crops</h2>
              <button onClick={() => setActiveModal('none')} style={styles.iconButton}><X size={20} /></button>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '48px', fontWeight: 300, margin: 0, color: '#166534' }}>{plots.filter((p: Plot) => p.status === 'In Culture').length}</p>
              <p style={{ margin: '8px 0 0', color: '#64748b' }}>Crops Currently In Culture</p>
            </div>
            <div>
              {plots.filter((p: Plot) => p.status === 'In Culture').map((plot: Plot) => (
                <div key={plot.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{plot.farmerName} {plot.farmerSurname}</span>
                  </div>
                  <span style={{ fontWeight: 300 }}>{plot.sizeHa} Ha</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'stats-health' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveModal('none')}>
          <div style={{ background: 'white', padding: '32px', borderRadius: '16px', maxWidth: '500px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 300, margin: 0 }}>Health Scores</h2>
              <button onClick={() => setActiveModal('none')} style={styles.iconButton}><X size={20} /></button>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '48px', fontWeight: 300, margin: 0, color: '#166534' }}>{Math.round(plots.reduce((sum: number, p: Plot) => sum + p.healthScore, 0) / plots.length)}%</p>
              <p style={{ margin: '8px 0 0', color: '#64748b' }}>Average Health Score</p>
            </div>
            <div>
              {plots.map((plot: Plot) => (
                <div key={plot.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: plot.healthScore >= 80 ? '#22c55e' : plot.healthScore >= 60 ? '#eab308' : '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: 600 }}>
                      {plot.healthScore}%
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600 }}>{plot.farmerName} {plot.farmerSurname}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>{plot.crop} ({plot.variety}) • {plot.sizeHa} Ha</p>
                    </div>
                  </div>
                  <span style={{ fontWeight: 600, color: plot.healthScore >= 80 ? '#166534' : plot.healthScore >= 60 ? '#ca8a04' : '#dc2626' }}>
                    {getScoreLabel(plot.healthScore)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'stats-produits' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveModal('none')}>
          <div style={{ background: 'white', padding: '32px', borderRadius: '16px', maxWidth: '600px', width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 300, margin: 0 }}>Product Distribution</h2>
              <button onClick={() => setActiveModal('none')} style={styles.iconButton}><X size={20} /></button>
            </div>
            
            {/* Product Distribution Stats */}
            {(() => {
              const cropDistribution: Record<string, number> = {};
              plots.forEach((p: Plot) => {
                const cropType = p.crop || 'Unknown';
                cropDistribution[cropType] = (cropDistribution[cropType] || 0) + 1;
              });
              const sortedCrops = Object.entries(cropDistribution).sort((a, b) => b[1] - a[1]);
              const total = Object.values(cropDistribution).reduce((a, b) => a + b, 0);
              
              return (
                <div>
                  <div style={{ marginBottom: '24px', padding: '16px', background: '#f0fdf4', borderRadius: '12px' }}>
                    <p style={{ fontSize: '48px', fontWeight: 300, margin: 0, color: '#166534' }}>{total}</p>
                    <p style={{ margin: '8px 0 0', color: '#64748b' }}>Total des parcelles créées</p>
                  </div>
                  
                  {sortedCrops.length > 0 ? (
                    <div style={{ marginBottom: '24px' }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#64748b', marginBottom: '12px' }}>TYPES DE PRODUITS</p>
                      {sortedCrops.map(([crop, count]) => (
                        <div key={crop} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #e2e8f0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ 
                              width: '32px', 
                              height: '32px', 
                              borderRadius: '8px', 
                              background: getCropColorByName(crop) || '#64748b',
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              color: 'white', 
                              fontSize: '12px', 
                              fontWeight: 600 
                            }}>
                              {count}
                            </div>
                            <div>
                              <p style={{ margin: 0, fontWeight: 300 }}>{crop}</p>
                              <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748b' }}>{((count / total) * 100).toFixed(1)}%</p>
                            </div>
                          </div>
                          <div style={{ width: '100px', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ 
                              width: `${(count / total) * 100}%`, 
                              height: '100%', 
                              background: getCropColorByName(crop) || '#64748b',
                              borderRadius: '4px'
                            }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ marginBottom: '24px', padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '12px' }}>
                      <p style={{ margin: 0, color: '#64748b' }}>Aucun produit enregistré</p>
                      <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#94a3b8' }}>Créez votre première parcelle pour voir la répartition</p>
                    </div>
                  )}
                </div>
              );
            })()}
            
            {/* Create Plot Button - removed per user request */}
            {/* <button 
              onClick={() => {
                setActiveModal('none');
                setIsDrawingMode(true);
              }}
              style={{
                width: '100%',
                padding: '16px',
                background: '#166534',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '16px'
              }}
            >
              <Plus size={20} /> Créer une nouvelle parcelle
            </button> */}
          </div>
        </div>
      )}
    </div>
  );
}

export default MyPlotManager;
