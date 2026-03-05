import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PieChart, Calculator, Package, Search, BarChart3, Users, RefreshCw, Grid, Map, Layers, 
  Edit3, Save, TrendingUp, TrendingDown, Plus, X, FileText, Printer, Trash2, Check, AlertCircle,
  ChevronDown, ChevronUp, DollarSign, Calendar, MapPin, User, FileDigit, Leaf, Tractor, FlaskConical,
  Award, Settings, Info, Download, Upload, Copy, ExternalLink, Filter, MoreVertical, Eye, EyeOff,
  Clock, Hash, Scale, Truck, ShoppingCart, CreditCard, Landmark, Target
} from 'lucide-react';

// ============================================================================
// 1. TYPES
// ============================================================================

type FinanceSection = 'dashboard' | 'operations' | 'inventory';
type OperationTab = 'farmers' | 'analysis';
type InventoryTab = 'activity' | 'inputs' | 'equipment';
type AnalysisStatus = 'profitable' | 'at-risk' | 'loss';
type TransactionType = 'expense' | 'revenue';
type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  name: string;
  amount: number;
  date: string;
  farmerId?: string;
  farmerName?: string;
  plotId?: string;
  reference?: string;
  attachment?: string;
  notes?: string;
}

interface Plot {
  id: string;
  name: string;
  farmerId: string;
  crop: string;
  variety: string;
  status: 'active' | 'fallow' | 'harvested';
  locationName: string;
  area: number;
  plantingDate?: string;
  expectedHarvestDate?: string;
  actualYield?: number;
}

interface Farmer {
  id: string;
  name: string;
  fydId: string;
  region: string;
  zone: string;
  phone: string;
  email?: string;
  registrationDate: string;
  plots: Plot[];
  customPrices?: Record<string, number>;
  customCosts?: Partial<CostStructure>;
}

interface ProfitabilityData {
  farmerId: string;
  farmerName: string;
  plotId?: string;
  plotName?: string;
  crop: string;
  area: number;
  grossMargin: number;
  netMargin: number;
  roi: number;
  breakEvenYield: number;
  actualYield: number;
  status: AnalysisStatus;
  revenuePerHa: number;
  costPerHa: number;
}

interface CostStructure {
  fixedCosts: {
    landRent: number;
    insurance: number;
    depreciation: number;
    taxes: number;
    administration: number;
  };
  variableCosts: {
    seeds: number;
    fertilizer: number;
    pesticide: number;
    irrigation: number;
    labor: number;
    transport: number;
    packaging: number;
    fuel: number;
    maintenance: number;
  };
}

interface PriceConfig {
  crop: string;
  defaultPrice: number;
  marketPrice?: number;
  lastUpdated?: string;
  customPrices: Record<string, number>;
}

interface InventoryItem {
  id: string;
  farmerId: string;
  farmerName: string;
  plotId?: string;
  product: string;
  bags: number;
  totalWeight: number;
  quality: string;
  location: string;
  status: 'stock' | 'sold' | 'reserved';
  date: string;
  saleDate?: string;
  salePrice?: number;
  buyer?: string;
  grade?: string;
  moisture?: number;
  notes?: string;
}

interface InputItem {
  id: string;
  item: string;
  category: 'Fertilizer' | 'Seeds' | 'Pesticide' | 'Herbicide' | 'Fuel' | 'Other';
  qty: number;
  unit: string;
  pricePerUnit: number;
  supplier: string;
  purchaseDate: string;
  expiryDate?: string;
  location: string;
  status: 'available' | 'low' | 'out' | 'expired';
  notes?: string;
}

interface EquipmentItem {
  id: string;
  name: string;
  type: 'Machinery' | 'Irrigation' | 'Hand Tool' | 'Storage' | 'Vehicle' | 'Other';
  model?: string;
  serialNumber?: string;
  qty: number;
  condition: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Needs Repair';
  location: string;
  lastMaintenance: string;
  nextMaintenance?: string;
  status: 'operational' | 'maintenance' | 'available' | 'retired';
  purchaseDate?: string;
  purchasePrice?: number;
  currentValue?: number;
  notes?: string;
}

interface CostConfig {
  id: string;
  name: string;
  farmerId?: string;
  plotId?: string;
  crop?: string;
  costs: CostStructure;
  createdAt: string;
  updatedAt: string;
  isDefault: boolean;
}

interface Notification {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface FilterState {
  farmerId: string | null;
  dateRange: { start: string | null; end: string | null };
  crop: string | null;
  status: string | null;
  search: string;
}

// ============================================================================
// 2. SAMPLE DATA
// ============================================================================

const generateId = (): string => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const SAMPLE_FARMERS: Farmer[] = [
  { 
    id: 'F1', 
    name: 'Abebe Kebede', 
    fydId: 'FYD-2024-001', 
    region: 'Oromia', 
    zone: 'Limmu',
    phone: '+251 91 123 4567',
    email: 'abebe.k@farmer.et',
    registrationDate: '2024-01-15',
    plots: [
      { id: 'PL-001', farmerId: 'F1', name: 'North Field', crop: 'Coffee', variety: 'Arabica', status: 'active', locationName: 'Oromia Zone A', area: 2.5, plantingDate: '2024-03-10', expectedHarvestDate: '2024-10-15' },
      { id: 'PL-002', farmerId: 'F1', name: 'East Field', crop: 'Coffee', variety: 'Typica', status: 'active', locationName: 'Oromia Zone A', area: 1.8, plantingDate: '2024-03-12', expectedHarvestDate: '2024-10-20' }
    ],
    customPrices: { 'Coffee': 28000 }
  },
  { 
    id: 'F2', 
    name: 'Tadesse Birhanu', 
    fydId: 'FYD-2024-002', 
    region: 'Oromia', 
    zone: 'Jimma',
    phone: '+251 92 234 5678',
    registrationDate: '2024-02-01',
    plots: [
      { id: 'PL-003', farmerId: 'F2', name: 'West Field', crop: 'Maize', variety: 'BH-540', status: 'active', locationName: 'Oromia Zone B', area: 4.0, plantingDate: '2024-04-05', expectedHarvestDate: '2024-08-20' }
    ],
    customPrices: {}
  },
  { 
    id: 'F3', 
    name: 'Almaz Tadesse', 
    fydId: 'FYD-2024-003', 
    region: 'SNNPR', 
    zone: 'Kaffa',
    phone: '+251 93 345 6789',
    registrationDate: '2024-01-20',
    plots: [
      { id: 'PL-004', farmerId: 'F3', name: 'South Field', crop: 'Coffee', variety: 'Typica', status: 'active', locationName: 'SNNPR Zone C', area: 2.8, plantingDate: '2024-03-05', expectedHarvestDate: '2024-10-25' },
      { id: 'PL-005', farmerId: 'F3', name: 'Hill Field', crop: 'Teff', variety: 'Magna', status: 'active', locationName: 'SNNPR Zone C', area: 1.5, plantingDate: '2024-05-10', expectedHarvestDate: '2024-09-15' }
    ],
    customPrices: { 'Coffee': 32000 }
  },
];

const DEFAULT_PRICES: PriceConfig[] = [
  { crop: 'Coffee', defaultPrice: 25000, marketPrice: 26500, lastUpdated: '2026-02-25', customPrices: {} },
  { crop: 'Maize', defaultPrice: 15000, marketPrice: 14200, lastUpdated: '2026-02-25', customPrices: {} },
  { crop: 'Teff', defaultPrice: 22000, marketPrice: 23500, lastUpdated: '2026-02-24', customPrices: {} },
  { crop: 'Wheat', defaultPrice: 18500, marketPrice: 17800, lastUpdated: '2026-02-23', customPrices: {} },
  { crop: 'Beans', defaultPrice: 18000, marketPrice: 19000, lastUpdated: '2026-02-22', customPrices: {} },
];

const DEFAULT_COST_STRUCTURE: CostStructure = {
  fixedCosts: {
    landRent: 5000,
    insurance: 1000,
    depreciation: 4000,
    taxes: 2000,
    administration: 1500,
  },
  variableCosts: {
    seeds: 15000,
    fertilizer: 18000,
    pesticide: 8000,
    irrigation: 5000,
    labor: 25000,
    transport: 3000,
    packaging: 2000,
    fuel: 3500,
    maintenance: 2000,
  },
};

const SAMPLE_TRANSACTIONS: Transaction[] = [
  { id: generateId(), type: 'expense', category: 'Inputs', name: 'Maize Seeds', amount: 25000, date: '2026-02-01', farmerId: 'F1', farmerName: 'Abebe Kebede', plotId: 'PL-001', reference: 'INV-2026-001' },
  { id: generateId(), type: 'revenue', category: 'Crop Sale', name: 'Coffee Arabica Sale', amount: 85000, date: '2026-02-01', farmerId: 'F1', farmerName: 'Abebe Kebede', plotId: 'PL-001', reference: 'SALE-2026-001' },
  { id: generateId(), type: 'expense', category: 'Labor', name: 'Labor Wages', amount: 30000, date: '2026-01-28', farmerId: 'F1', farmerName: 'Abebe Kebede', plotId: 'PL-002' },
  { id: generateId(), type: 'revenue', category: 'Crop Sale', name: 'Maize Sale', amount: 45000, date: '2026-01-25', farmerId: 'F1', farmerName: 'Abebe Kebede', plotId: 'PL-002' },
  { id: generateId(), type: 'expense', category: 'Fertilizer', name: 'NPK Fertilizer', amount: 18000, date: '2026-01-20', farmerId: 'F2', farmerName: 'Tadesse Birhanu', plotId: 'PL-003' },
  { id: generateId(), type: 'revenue', category: 'Crop Sale', name: 'Teff Sale', amount: 65000, date: '2026-02-10', farmerId: 'F2', farmerName: 'Tadesse Birhanu', plotId: 'PL-003' },
  { id: generateId(), type: 'expense', category: 'Inputs', name: 'Herbicide', amount: 12000, date: '2026-01-15', farmerId: 'F2', farmerName: 'Tadesse Birhanu', plotId: 'PL-003' },
  { id: generateId(), type: 'revenue', category: 'Crop Sale', name: 'Corn Sale', amount: 55000, date: '2026-02-05', farmerId: 'F3', farmerName: 'Almaz Tadesse', plotId: 'PL-004' },
  { id: generateId(), type: 'expense', category: 'Labor', name: 'Harvest Labor', amount: 20000, date: '2026-01-30', farmerId: 'F3', farmerName: 'Almaz Tadesse', plotId: 'PL-004' },
  { id: generateId(), type: 'expense', category: 'Equipment', name: 'Sprayer Rental', amount: 8000, date: '2026-01-25', farmerId: 'F3', farmerName: 'Almaz Tadesse', plotId: 'PL-005' },
];

const SAMPLE_INVENTORY: InventoryItem[] = [
  { id: generateId(), farmerId: 'F1', farmerName: 'Abebe Kebede', plotId: 'PL-001', product: 'Coffee Arabica', bags: 25, totalWeight: 2500, quality: 'Grade 1', location: 'Warehouse A', status: 'stock', date: '2026-02-10', grade: 'A', moisture: 11.5 },
  { id: generateId(), farmerId: 'F2', farmerName: 'Tadesse Birhanu', plotId: 'PL-003', product: 'Teff Magna', bags: 50, totalWeight: 5000, quality: 'Premium', location: 'Warehouse B', status: 'stock', date: '2026-02-08', grade: 'Premium', moisture: 10.2 },
  { id: generateId(), farmerId: 'F3', farmerName: 'Almaz Tadesse', plotId: 'PL-004', product: 'Coffee Typica', bags: 18, totalWeight: 1800, quality: 'Grade 2', location: 'Warehouse A', status: 'sold', date: '2026-02-05', saleDate: '2026-02-15', salePrice: 32000, buyer: 'Ethio Coffee Export' },
];

const SAMPLE_INPUTS: InputItem[] = [
  { id: generateId(), item: 'NPK Fertilizer', category: 'Fertilizer', qty: 500, unit: '50kg', pricePerUnit: 2500, supplier: 'EthioAgri', purchaseDate: '2026-01-10', location: 'Store A', status: 'available' },
  { id: generateId(), item: 'Urea', category: 'Fertilizer', qty: 300, unit: '50kg', pricePerUnit: 1800, supplier: 'EthioAgri', purchaseDate: '2026-01-10', location: 'Store A', status: 'available' },
  { id: generateId(), item: 'Maize Seeds BH-540', category: 'Seeds', qty: 150, unit: '10kg', pricePerUnit: 3500, supplier: 'SeedCo', purchaseDate: '2026-01-15', location: 'Store B', status: 'low' },
  { id: generateId(), item: 'Coffee Arabica Seeds', category: 'Seeds', qty: 80, unit: '5kg', pricePerUnit: 4500, supplier: 'SeedCo', purchaseDate: '2026-01-15', location: 'Store B', status: 'available' },
  { id: generateId(), item: 'Pesticide - Copper', category: 'Pesticide', qty: 45, unit: '1L', pricePerUnit: 1200, supplier: 'CropPro', purchaseDate: '2026-01-20', location: 'Store A', status: 'available' },
];

const SAMPLE_EQUIPMENT: EquipmentItem[] = [
  { id: generateId(), name: 'Tractor - John Deere', type: 'Machinery', model: '5050D', serialNumber: 'JD5050-2024-001', qty: 2, condition: 'Good', location: 'Main Shed', lastMaintenance: '2026-01-15', nextMaintenance: '2026-04-15', status: 'operational', purchaseDate: '2024-01-15', purchasePrice: 850000, currentValue: 750000 },
  { id: generateId(), name: 'Sprayer - Mechanical', type: 'Machinery', qty: 5, condition: 'Fair', location: 'Warehouse B', lastMaintenance: '2025-12-20', nextMaintenance: '2026-03-20', status: 'operational' },
  { id: generateId(), name: 'Irrigation Pump', type: 'Irrigation', qty: 8, condition: 'Good', location: 'Pump House', lastMaintenance: '2026-02-01', nextMaintenance: '2026-05-01', status: 'operational' },
  { id: generateId(), name: 'Harvesting Sickle', type: 'Hand Tool', qty: 45, condition: 'Good', location: 'Tool Room', lastMaintenance: '2026-01-10', status: 'available' },
  { id: generateId(), name: 'Storage Silo - 10t', type: 'Storage', qty: 3, condition: 'Excellent', location: 'Warehouse A', lastMaintenance: '2025-11-05', nextMaintenance: '2026-05-05', status: 'operational' },
];

// ============================================================================
// 3. UTILS & HELPERS
// ============================================================================

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatNumber = (value: number, decimals: number = 1): string => {
  return new Intl.NumberFormat('en-ET', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-ET', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatPercent = (value: number): string => {
  return new Intl.NumberFormat('en-ET', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);
};

const getStatusColor = (status: AnalysisStatus): { bg: string; text: string; icon: string } => {
  switch (status) {
    case 'profitable': return { bg: 'bg-green-100', text: 'text-green-700', icon: '🟢' };
    case 'at-risk': return { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: '🟡' };
    case 'loss': return { bg: 'bg-red-100', text: 'text-red-700', icon: '🔴' };
  }
};

const getInventoryStatusColor = (status: string): { bg: string; text: string } => {
  switch (status) {
    case 'stock': return { bg: 'bg-green-100', text: 'text-green-700' };
    case 'sold': return { bg: 'bg-blue-100', text: 'text-blue-700' };
    case 'reserved': return { bg: 'bg-purple-100', text: 'text-purple-700' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-700' };
  }
};

const getInputStatusColor = (status: string): { bg: string; text: string } => {
  switch (status) {
    case 'available': return { bg: 'bg-green-100', text: 'text-green-700' };
    case 'low': return { bg: 'bg-yellow-100', text: 'text-yellow-700' };
    case 'out': return { bg: 'bg-red-100', text: 'text-red-700' };
    case 'expired': return { bg: 'bg-gray-100', text: 'text-gray-700' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-700' };
  }
};

const getEquipmentStatusColor = (status: string): { bg: string; text: string } => {
  switch (status) {
    case 'operational': return { bg: 'bg-green-100', text: 'text-green-700' };
    case 'available': return { bg: 'bg-blue-100', text: 'text-blue-700' };
    case 'maintenance': return { bg: 'bg-yellow-100', text: 'text-yellow-700' };
    case 'retired': return { bg: 'bg-gray-100', text: 'text-gray-700' };
    default: return { bg: 'bg-gray-100', text: 'text-gray-700' };
  }
};

const calculatePlotProfitability = (
  plot: Plot,
  transactions: Transaction[],
  prices: PriceConfig[],
  costStructure: CostStructure
): ProfitabilityData => {
  const priceConfig = prices.find(p => p.crop === plot.crop);
  const baseYield = plot.crop === 'Coffee' ? 2.8 : plot.crop === 'Maize' ? 4.2 : 2.5;
  const actualYield = plot.actualYield || baseYield;
  
  // Calculate financials from actual transactions
  const plotTransactions = transactions.filter(t => t.plotId === plot.id);
  
  const revenue = plotTransactions
    .filter(t => t.type === 'revenue')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const costs = plotTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const revenuePerHa = plot.area > 0 ? revenue / plot.area : 0;
  const costPerHa = plot.area > 0 ? costs / plot.area : 0;
  
  // Fallback for break-even calculation
  const price = priceConfig?.defaultPrice || 25000;
  
  const grossMargin = revenue - costs; // Simplified for this view
  const netMargin = revenue - costs;
  const roi = costs > 0 ? netMargin / costs : 0;
  const breakEvenYield = price > 0 ? costPerHa / price : 0;
  
  let status: AnalysisStatus = 'profitable';
  if (roi <= 0) status = 'loss';
  else if (roi < 0.2) status = 'at-risk';
  
  return {
    farmerId: plot.farmerId,
    farmerName: SAMPLE_FARMERS.find(f => f.id === plot.farmerId)?.name || 'Unknown',
    plotId: plot.id,
    plotName: plot.name,
    crop: plot.crop,
    area: plot.area,
    grossMargin,
    netMargin,
    roi,
    breakEvenYield,
    actualYield,
    status,
    revenuePerHa,
    costPerHa,
  };
};

// ============================================================================
// 4. COMPONENTS
// ============================================================================

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
    warning: 'bg-yellow-50 border-yellow-200',
  }[type];

  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800',
    warning: 'text-yellow-800',
  }[type];

  const Icon = {
    success: Check,
    error: AlertCircle,
    info: Info,
    warning: AlertCircle,
  }[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border ${bgColor} shadow-lg`}
    >
      <Icon size={18} className={textColor} />
      <span className={`text-sm font-medium ${textColor}`}>{message}</span>
      <button onClick={onClose} className={`ml-4 ${textColor} hover:opacity-70`}>
        <X size={16} />
      </button>
    </motion.div>
  );
};

interface FarmerSelectorProps {
  farmers: Farmer[];
  selectedFarmerId: string | null;
  onSelect: (farmerId: string | null) => void;
}

const FarmerSelector: React.FC<FarmerSelectorProps> = ({ farmers, selectedFarmerId, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedFarmer = farmers.find(f => f.id === selectedFarmerId);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors min-w-60"
      >
        <Users size={18} className="text-gray-500" />
        <span className="flex-1 text-left text-sm font-medium text-gray-700">
          {selectedFarmer ? selectedFarmer.name : 'All Farmers'}
        </span>
        <ChevronDown size={16} className={`text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-80 overflow-y-auto"
          >
            <button
              onClick={() => {
                onSelect(null);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                !selectedFarmerId ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
              }`}
            >
              All Farmers
            </button>
            {farmers.map(farmer => (
              <button
                key={farmer.id}
                onClick={() => {
                  onSelect(farmer.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                  selectedFarmerId === farmer.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                }`}
              >
                <div className="font-medium">{farmer.name}</div>
                <div className="text-xs text-gray-500">{farmer.fydId} • {farmer.region}</div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: number;
  color?: 'green' | 'red' | 'blue' | 'yellow' | 'purple';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, trend, color = 'blue' }) => {
  const colorClasses = {
    green: 'bg-green-50 text-green-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
    yellow: 'bg-yellow-50 text-yellow-700',
    purple: 'bg-purple-50 text-purple-700',
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            trend >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-sm text-gray-500">{title}</div>
        <div className="text-xl font-semibold text-gray-900">{value}</div>
        {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
      </div>
    </div>
  );
};

interface SectionCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const SectionCard: React.FC<SectionCardProps> = ({ title, subtitle, action, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div
        className="px-5 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
          <button className="p-1 hover:bg-gray-200 rounded">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="p-5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface DataTableProps {
  headers: { key: string; label: string; align?: 'left' | 'right' | 'center' }[];
  data: any[];
  renderRow: (item: any, index: number) => React.ReactNode;
  emptyMessage?: string;
}

const DataTable: React.FC<DataTableProps> = ({ headers, data, renderRow, emptyMessage = "No data available" }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <FileText size={40} className="mx-auto text-gray-300 mb-3" />
        <p className="text-gray-500 text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            {headers.map(header => (
              <th
                key={header.key}
                className={`px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  header.align === 'right' ? 'text-right' : header.align === 'center' ? 'text-center' : 'text-left'
                }`}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((item, index) => renderRow(item, index))}
        </tbody>
      </table>
    </div>
  );
};

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
}) => {
  if (!isOpen) return null;

  const colors = {
    danger: { bg: 'bg-red-600', hover: 'hover:bg-red-700' },
    warning: { bg: 'bg-yellow-600', hover: 'hover:bg-yellow-700' },
    info: { bg: 'bg-blue-600', hover: 'hover:bg-blue-700' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-sm font-medium text-white ${colors[type].bg} rounded-lg ${colors[type].hover} transition-colors`}
          >
            {confirmText}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ============================================================================
// 5. MAIN COMPONENT
// ============================================================================

export default function FinanceManagement({ plots = [] }: { plots?: any[] }) {
  // Generate farmers from plots data
  const farmersFromPlots = useMemo((): Farmer[] => {
    const farmerMap: Record<string, Farmer> = {};
    
    plots.forEach((plot: any) => {
      const farmerId = plot.faydaId || plot.farmerName?.toLowerCase().replace(/\s/g, '-') || plot.id;
      
      if (!farmerMap[farmerId]) {
        farmerMap[farmerId] = {
          id: farmerId,
          name: `${plot.farmerName} ${plot.farmerSurname}`.trim() || 'Unknown Farmer',
          fydId: plot.faydaId || '',
          region: plot.locationName?.split(' ')[0] || 'Unknown',
          zone: plot.locationName || 'Unknown',
          phone: plot.phone || '',
          email: '',
          registrationDate: new Date().toISOString().split('T')[0],
          plots: [],
          customPrices: {},
          customCosts: {}
        };
      }
      
      farmerMap[farmerId].plots.push({
        id: plot.id,
        name: `${plot.crop} Plot`,
        farmerId: farmerId,
        crop: plot.crop || 'Unknown',
        variety: plot.variety || '',
        status: (plot.status === 'In Culture' ? 'active' : plot.status === 'Harvested' ? 'harvested' : 'fallow') as 'active' | 'fallow' | 'harvested',
        locationName: plot.locationName || '',
        area: plot.sizeHa || 0,
        plantingDate: plot.plantDate || '',
        expectedHarvestDate: plot.harvestDateEst || ''
      });
    });
    
    return Object.values(farmerMap);
  }, [plots]);

  // Use farmers from plots or fallback to static SAMPLE_FARMERS if empty
  const farmers: Farmer[] = farmersFromPlots.length > 0 ? farmersFromPlots as Farmer[] : SAMPLE_FARMERS;
  
  const [activeSection, setActiveSection] = useState<FinanceSection>('dashboard');
  const [activeOperationTab, setActiveOperationTab] = useState<OperationTab>('farmers');
  const [activeInventoryTab, setActiveInventoryTab] = useState<InventoryTab>('activity');
  
  // Filter state
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    farmerId: null,
    dateRange: { start: null, end: null },
    crop: null,
    status: null,
    search: '',
  });

  // Generate transactions from plots data
  const generatedTransactions = useMemo(() => {
    const txs: Transaction[] = [];
    
    plots.forEach((plot: any) => {
      const farmerId = plot.faydaId || plot.farmerName?.toLowerCase().replace(/\s/g, '-') || plot.id;
      const farmerName = `${plot.farmerName} ${plot.farmerSurname}`.trim();
      
      // Generate expenses from plot financials
      if (plot.financials) {
        if (plot.financials.inputCosts > 0) {
          txs.push({
            id: `exp-input-${plot.id}`,
            type: 'expense',
            category: 'Inputs',
            name: `Inputs for ${plot.crop}`,
            amount: plot.financials.inputCosts,
            date: '2026-02-15',
            farmerId,
            farmerName,
            plotId: plot.id,
            reference: `INV-${plot.id.substring(0, 5)}`
          });
        }
        if (plot.financials.laborCosts > 0) {
          txs.push({
            id: `exp-labor-${plot.id}`,
            type: 'expense',
            category: 'Labor',
            name: `Labor for ${plot.crop}`,
            amount: plot.financials.laborCosts,
            date: '2026-02-20',
            farmerId,
            farmerName,
            plotId: plot.id
          });
        }
        
        // Generate revenue
        const projectedRevenue = (plot.financials.projectedYield || 0) * (plot.financials.marketPrice || 0);
        if (projectedRevenue > 0) {
          txs.push({
            id: `rev-${plot.id}`,
            type: 'revenue',
            category: 'Crop Sale',
            name: `Sale of ${plot.crop}`,
            amount: projectedRevenue,
            date: '2026-03-01',
            farmerId,
            farmerName,
            plotId: plot.id,
            reference: `SALE-${plot.id.substring(0, 5)}`
          });
        }
      }
    });
    
    return txs;
  }, [plots]);

  // Data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [priceConfigs, setPriceConfigs] = useState<PriceConfig[]>(DEFAULT_PRICES);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(SAMPLE_INVENTORY);
  const [inputItems, setInputItems] = useState<InputItem[]>(SAMPLE_INPUTS);
  const [equipmentItems, setEquipmentItems] = useState<EquipmentItem[]>(SAMPLE_EQUIPMENT);
  const [costConfigs, setCostConfigs] = useState<CostConfig[]>([
    {
      id: 'default',
      name: 'Default Configuration',
      costs: DEFAULT_COST_STRUCTURE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: true,
    },
  ]);

  // UI State
  const [toasts, setToasts] = useState<Notification[]>([]);
  const [editingItem, setEditingItem] = useState<{ type: string; id: string | null }>({ type: '', id: null });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: string; id: string } | null>(null);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [transactionType, setTransactionType] = useState<TransactionType>('expense');
  const [newTransaction, setNewTransaction] = useState<Partial<Transaction>>({});
  const [showPriceEditor, setShowPriceEditor] = useState(false);
  const [showCostSimulator, setShowCostSimulator] = useState(false);
  const [simulationParams, setSimulationParams] = useState({ priceChange: 0, yieldChange: 0 });
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    budget: true,
    summary: true,
    transactions: true,
    plots: true,
  });

  // Sync transactions when plots change
  useEffect(() => {
    setTransactions(prev => {
      // Keep manually added transactions (those not starting with auto-generated prefixes)
      const manualTxs = prev.filter(t => !t.id.startsWith('exp-') && !t.id.startsWith('rev-'));
      // Combine with newly generated ones
      return [...generatedTransactions, ...manualTxs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  }, [generatedTransactions]);

  // Notifications
  const addToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = generateId();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  // Computed values
  const selectedFarmer = useMemo(() => 
    farmers.find(f => f.id === selectedFarmerId), 
    [selectedFarmerId, farmers]
  );

  const filteredFarmers = useMemo(() => {
    if (!filters.search) return farmers;
    const query = filters.search.toLowerCase();
    return farmers.filter(f => 
      f.name.toLowerCase().includes(query) ||
      f.fydId.toLowerCase().includes(query) ||
      f.region.toLowerCase().includes(query) ||
      f.plots.some(p => p.name.toLowerCase().includes(query) || p.crop.toLowerCase().includes(query))
    );
  }, [farmers, filters.search]);

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    
    if (selectedFarmerId) {
      filtered = filtered.filter(t => t.farmerId === selectedFarmerId);
    }
    
    if (filters.dateRange.start) {
      filtered = filtered.filter(t => t.date >= filters.dateRange.start!);
    }
    
    if (filters.dateRange.end) {
      filtered = filtered.filter(t => t.date <= filters.dateRange.end!);
    }
    
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, selectedFarmerId, filters.dateRange]);

  const filteredInventory = useMemo(() => {
    let filtered = inventoryItems;
    
    if (selectedFarmerId) {
      filtered = filtered.filter(i => i.farmerId === selectedFarmerId);
    }
    
    if (filters.status) {
      filtered = filtered.filter(i => i.status === filters.status);
    }
    
    if (filters.search) {
      const query = filters.search.toLowerCase();
      filtered = filtered.filter(i => 
        i.product.toLowerCase().includes(query) ||
        i.farmerName.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [inventoryItems, selectedFarmerId, filters.status, filters.search]);

  const plotProfitability = useMemo(() => {
    const results: ProfitabilityData[] = [];
    const defaultConfig = costConfigs.find(c => c.isDefault) || costConfigs[0];
    
    farmers.forEach(farmer => {
      farmer.plots.forEach(plot => {
        const farmerConfig = costConfigs.find(c => c.farmerId === farmer.id && c.plotId === plot.id) || 
                            costConfigs.find(c => c.farmerId === farmer.id) ||
                            defaultConfig;
        
        results.push(calculatePlotProfitability(plot, transactions, priceConfigs, farmerConfig.costs));
      });
    });
    
    if (selectedFarmerId) {
      return results.filter(r => r.farmerId === selectedFarmerId);
    }
    
    return results;
  }, [farmers, transactions, priceConfigs, costConfigs, selectedFarmerId]);

  const totalRevenue = useMemo(() => 
    filteredTransactions.filter(t => t.type === 'revenue').reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions]
  );

  const totalExpenses = useMemo(() => 
    filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
    [filteredTransactions]
  );

  const netBalance = useMemo(() => totalRevenue - totalExpenses, [totalRevenue, totalExpenses]);

  const totalPlots = useMemo(() => {
    if (selectedFarmerId) {
      return farmers.find(f => f.id === selectedFarmerId)?.plots.length || 0;
    }
    return farmers.reduce((sum, f) => sum + f.plots.length, 0);
  }, [farmers, selectedFarmerId]);

  const totalArea = useMemo(() => {
    if (selectedFarmerId) {
      return farmers.find(f => f.id === selectedFarmerId)?.plots.reduce((sum, p) => sum + p.area, 0) || 0;
    }
    return farmers.reduce((sum, f) => sum + f.plots.reduce((s, p) => s + p.area, 0), 0);
  }, [farmers, selectedFarmerId]);

  const averageROI = useMemo(() => {
    if (plotProfitability.length === 0) return 0;
    return plotProfitability.reduce((sum, p) => sum + p.roi, 0) / plotProfitability.length;
  }, [plotProfitability]);

  const totalInventoryValue = useMemo(() => {
    return inventoryItems
      .filter(i => i.status === 'stock')
      .reduce((sum, i) => {
        const price = priceConfigs.find(p => p.crop === i.product.split(' ')[0])?.defaultPrice || 25000;
        return sum + (i.totalWeight / 1000) * price;
      }, 0);
  }, [inventoryItems, priceConfigs]);

  // Actions
  const handleDelete = useCallback((type: string, id: string) => {
    setItemToDelete({ type, id });
    setShowDeleteModal(true);
  }, []);

  const confirmDelete = useCallback(() => {
    if (!itemToDelete) return;

    switch (itemToDelete.type) {
      case 'transaction':
        setTransactions(prev => prev.filter(t => t.id !== itemToDelete.id));
        addToast('Transaction deleted successfully', 'success');
        break;
      case 'inventory':
        setInventoryItems(prev => prev.filter(i => i.id !== itemToDelete.id));
        addToast('Product deleted successfully', 'success');
        break;
      case 'input':
        setInputItems(prev => prev.filter(i => i.id !== itemToDelete.id));
        addToast('Input deleted successfully', 'success');
        break;
      case 'equipment':
        setEquipmentItems(prev => prev.filter(e => e.id !== itemToDelete.id));
        addToast('Equipment deleted successfully', 'success');
        break;
    }

    setItemToDelete(null);
  }, [itemToDelete, addToast]);

  const handleSaveTransaction = useCallback(() => {
    if (!newTransaction.category || !newTransaction.name || !newTransaction.amount || !newTransaction.date) {
      addToast('Please fill in all required fields', 'error');
      return;
    }

    const transaction: Transaction = {
      id: generateId(),
      type: transactionType,
      category: newTransaction.category,
      name: newTransaction.name,
      amount: Number(newTransaction.amount),
      date: newTransaction.date,
      farmerId: selectedFarmerId || undefined,
      farmerName: selectedFarmer?.name,
      reference: newTransaction.reference,
      notes: newTransaction.notes,
    };

    setTransactions(prev => [transaction, ...prev]);
    setNewTransaction({});
    setShowTransactionForm(false);
    addToast('Transaction added successfully', 'success');
  }, [newTransaction, transactionType, selectedFarmerId, selectedFarmer?.name, addToast]);

  const handleUpdatePrice = useCallback((crop: string, farmerId: string | null, price: number) => {
    setPriceConfigs(prev => prev.map(config => {
      if (config.crop === crop) {
        if (farmerId) {
          return {
            ...config,
            customPrices: { ...config.customPrices, [farmerId]: price }
          };
        } else {
          return { ...config, defaultPrice: price };
        }
      }
      return config;
    }));
    addToast('Price updated', 'success');
  }, [addToast]);

  const handleApplyMarketPrice = useCallback((crop: string) => {
    setPriceConfigs(prev => prev.map(config => {
      if (config.crop === crop && config.marketPrice) {
        return { ...config, defaultPrice: config.marketPrice };
      }
      return config;
    }));
    addToast('Market price applied', 'success');
  }, [addToast]);

  const handleSaveCostConfig = useCallback((name: string, farmerId?: string, plotId?: string, crop?: string) => {
    const newConfig: CostConfig = {
      id: generateId(),
      name,
      farmerId,
      plotId,
      crop,
      costs: DEFAULT_COST_STRUCTURE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: false,
    };
    
    setCostConfigs(prev => [...prev, newConfig]);
    addToast('Configuration saved', 'success');
  }, [addToast]);

  const handlePrint = useCallback((type: 'dashboard' | 'expenses' | 'revenue' | 'analysis') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const title = {
      dashboard: 'Financial Dashboard',
      expenses: 'Expenses Report',
      revenue: 'Revenue Report',
      analysis: 'Profitability Analysis',
    }[type];

    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
            h1 { color: #1e3a5f; font-size: 24px; margin-bottom: 8px; }
            .date { color: #666; font-size: 12px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #f5f5f5; padding: 10px; text-align: left; border-bottom: 2px solid #ddd; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .positive { color: #16a34a; }
            .negative { color: #dc2626; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
            .card { background: #f9f9f9; padding: 15px; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="date">Generated on ${new Date().toLocaleDateString('en-US')}</div>
          
          <div class="summary">
            <div class="card">
              <div style="font-size: 12px; color: #666;">Total Revenue</div>
              <div style="font-size: 20px; font-weight: bold; color: #16a34a;">${formatCurrency(totalRevenue)}</div>
            </div>
            <div class="card">
              <div style="font-size: 12px; color: #666;">Total Expenses</div>
              <div style="font-size: 20px; font-weight: bold; color: #dc2626;">${formatCurrency(totalExpenses)}</div>
            </div>
            <div class="card">
              <div style="font-size: 12px; color: #666;">Net Balance</div>
              <div style="font-size: 20px; font-weight: bold; ${netBalance >= 0 ? 'color: #16a34a;' : 'color: #dc2626;'}">${formatCurrency(netBalance)}</div>
            </div>
            <div class="card">
              <div style="font-size: 12px; color: #666;">Average ROI</div>
              <div style="font-size: 20px; font-weight: bold;">${formatPercent(averageROI)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Description</th>
                <th align="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTransactions.map(t => `
                <tr>
                  <td>${formatDate(t.date)}</td>
                  <td>${t.type === 'revenue' ? 'Revenue' : 'Expense'}</td>
                  <td>${t.category}</td>
                  <td>${t.name}</td>
                  <td align="right" class="${t.type === 'revenue' ? 'positive' : 'negative'}">
                    ${t.type === 'revenue' ? '+' : '-'} ${formatCurrency(t.amount)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  }, [totalRevenue, totalExpenses, netBalance, averageROI, filteredTransactions, formatCurrency, formatDate, formatPercent]);

  // =========================================================================
  // RENDER DASHBOARD
  // =========================================================================
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Header with selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Financial Dashboard</h2>
          <p className="text-sm text-gray-500 mt-1">Performance Overview</p>
        </div>
        <div className="flex items-center gap-3">
          <FarmerSelector
            farmers={farmers}
            selectedFarmerId={selectedFarmerId}
            onSelect={setSelectedFarmerId}
          />
          <button
            onClick={() => handlePrint('dashboard')}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Print"
          >
            <Printer size={18} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          subtitle={`${filteredTransactions.filter(t => t.type === 'revenue').length} transactions`}
          icon={<TrendingUp size={20} />}
          trend={12.5}
          color="green"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          subtitle={`${filteredTransactions.filter(t => t.type === 'expense').length} transactions`}
          icon={<TrendingDown size={20} />}
          trend={-5.2}
          color="red"
        />
        <StatCard
          title="Net Balance"
          value={formatCurrency(netBalance)}
          subtitle={netBalance >= 0 ? 'Profit' : 'Loss'}
          icon={<DollarSign size={20} />}
          color={netBalance >= 0 ? 'green' : 'red'}
        />
        <StatCard
          title="Inventory Value"
          value={formatCurrency(totalInventoryValue)}
          subtitle={`${inventoryItems.filter(i => i.status === 'stock').length} products in stock`}
          icon={<Package size={20} />}
          color="blue"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setTransactionType('revenue');
            setShowTransactionForm(true);
          }}
          className="p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={16} />
          New Revenue
        </button>
        <button
          onClick={() => {
            setTransactionType('expense');
            setShowTransactionForm(true);
          }}
          className="p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus size={16} />
          New Expense
        </button>
      </div>

      {/* Transaction Form Modal */}
      <AnimatePresence>
        {showTransactionForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowTransactionForm(false)} />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {transactionType === 'revenue' ? 'New Revenue' : 'New Expense'}
                  </h3>
                  <button
                    onClick={() => setShowTransactionForm(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                    <select
                      value={newTransaction.category || ''}
                      onChange={e => setNewTransaction({ ...newTransaction, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Sélectionner...</option>
                      {transactionType === 'revenue' ? (
                        <>
                          <option value="Crop Sale">Vente de récolte</option>
                          <option value="Subsidy">Subvention</option>
                          <option value="Other">Autre</option>
                        </>
                      ) : (
                        <>
                          <option value="Inputs">Intrants</option>
                          <option value="Labor">Main d'œuvre</option>
                          <option value="Transport">Transport</option>
                          <option value="Equipment">Équipement</option>
                          <option value="Other">Autre</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input
                      type="text"
                      value={newTransaction.name || ''}
                      onChange={e => setNewTransaction({ ...newTransaction, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Vente de café, Achat d'engrais..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Montant (ETB)</label>
                      <input
                        type="number"
                        value={newTransaction.amount || ''}
                        onChange={e => setNewTransaction({ ...newTransaction, amount: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={newTransaction.date || ''}
                        onChange={e => setNewTransaction({ ...newTransaction, date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reference (optional)</label>
                    <input
                      type="text"
                      value={newTransaction.reference || ''}
                      onChange={e => setNewTransaction({ ...newTransaction, reference: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Invoice #..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                    <textarea
                      value={newTransaction.notes || ''}
                      onChange={e => setNewTransaction({ ...newTransaction, notes: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={2}
                      placeholder="Additional information..."
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={handleSaveTransaction}
                      className={`flex-1 py-2 px-4 rounded-lg text-white font-medium transition-colors ${
                        transactionType === 'revenue' 
                          ? 'bg-green-600 hover:bg-green-700' 
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setShowTransactionForm(false)}
                      className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Price Editor Modal */}
      <AnimatePresence>
        {showPriceEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowPriceEditor(false)} />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Price Configuration</h3>
                  <button
                    onClick={() => setShowPriceEditor(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  {priceConfigs.map(config => (
                    <div key={config.crop} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">{config.crop}</h4>
                          {config.marketPrice && (
                            <p className="text-xs text-gray-500 mt-1">
                              Market Price: {formatCurrency(config.marketPrice)} • Updated on {formatDate(config.lastUpdated || '')}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleApplyMarketPrice(config.crop)}
                          className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
                          disabled={!config.marketPrice}
                        >
                          Apply Market Price
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Default Price (ETB/t)</label>
                          <input
                            type="number"
                            value={config.defaultPrice}
                            onChange={e => handleUpdatePrice(config.crop, null, Number(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                        {farmers.map(farmer => (
                          <div key={farmer.id}>
                            <label className="block text-xs text-gray-500 mb-1">{farmer.name}</label>
                            <input
                              type="number"
                              value={config.customPrices[farmer.id] || config.defaultPrice}
                              onChange={e => handleUpdatePrice(config.crop, farmer.id, Number(e.target.value))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder={config.defaultPrice.toString()}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setShowPriceEditor(false)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cost Simulator Modal */}
      <AnimatePresence>
        {showCostSimulator && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowCostSimulator(false)} />
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Profitability Simulator</h3>
                  <button
                    onClick={() => setShowCostSimulator(false)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sales Price Variation: {simulationParams.priceChange > 0 ? '+' : ''}{simulationParams.priceChange}%
                    </label>
                    <input
                      type="range"
                      min="-50"
                      max="100"
                      value={simulationParams.priceChange}
                      onChange={e => setSimulationParams({ ...simulationParams, priceChange: Number(e.target.value) })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>-50%</span>
                      <span>0%</span>
                      <span>+100%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Yield Variation: {simulationParams.yieldChange > 0 ? '+' : ''}{simulationParams.yieldChange}%
                    </label>
                    <input
                      type="range"
                      min="-70"
                      max="50"
                      value={simulationParams.yieldChange}
                      onChange={e => setSimulationParams({ ...simulationParams, yieldChange: Number(e.target.value) })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>-70%</span>
                      <span>0%</span>
                      <span>+50%</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-3">Impact on Profitability</h4>
                    {plotProfitability.slice(0, 3).map(plot => {
                      const simulatedRevenue = plot.revenuePerHa * plot.area * (1 + simulationParams.priceChange / 100);
                      const simulatedYield = plot.actualYield * (1 + simulationParams.yieldChange / 100);
                      const simulatedNetMargin = simulatedRevenue - (plot.costPerHa * plot.area);
                      const simulatedROI = simulatedNetMargin / (plot.costPerHa * plot.area);
                      
                      return (
                        <div key={plot.plotId} className="mb-3 last:mb-0 border-b border-gray-200 last:border-0 pb-3 last:pb-0">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="font-medium">{plot.plotName} ({plot.crop})</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              simulatedROI > 0.2 ? 'bg-green-100 text-green-700' :
                              simulatedROI > 0 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              ROI: {formatPercent(simulatedROI)}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-gray-500">Net Margin:</span>
                              <span className={`ml-2 font-medium ${simulatedNetMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatCurrency(simulatedNetMargin)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Yield:</span>
                              <span className="ml-2 font-medium">{formatNumber(simulatedYield)} t/ha</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transactions Section */}
      <SectionCard
        title="Transaction History"
        subtitle={`${filteredTransactions.length} transactions • Last updated Mar 1, 2026`}
        action={
          <button
            onClick={() => handlePrint('expenses')}
            className="p-2 hover:bg-gray-200 rounded transition-colors"
            title="Print"
          >
            <Printer size={16} />
          </button>
        }
      >
        <DataTable
          headers={[
            { key: 'date', label: 'Date' },
            { key: 'type', label: 'Type' },
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            { key: 'farmer', label: 'Farmer' },
            { key: 'amount', label: 'Amount', align: 'right' },
            { key: 'actions', label: '', align: 'center' },
          ]}
          data={filteredTransactions}
          renderRow={(transaction: Transaction) => (
            <tr key={transaction.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-600">{formatDate(transaction.date)}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  transaction.type === 'revenue' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {transaction.type === 'revenue' ? 'Revenue' : 'Expense'}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{transaction.category}</td>
              <td className="px-4 py-3">
                <div className="font-medium text-gray-900">{transaction.name}</div>
                {transaction.reference && (
                  <div className="text-xs text-gray-500 mt-0.5">Ref: {transaction.reference}</div>
                )}
              </td>
              <td className="px-4 py-3 text-gray-600">{transaction.farmerName || '-'}</td>
              <td className={`px-4 py-3 text-right font-medium ${
                transaction.type === 'revenue' ? 'text-green-600' : 'text-red-600'
              }`}>
                {transaction.type === 'revenue' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </td>
              <td className="px-4 py-3 text-center">
                <button
                  onClick={() => handleDelete('transaction', transaction.id)}
                  className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-600 rounded transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          )}
        />
      </SectionCard>

      {/* Plots Performance Section */}
      <SectionCard
        title="Plot Performance"
        subtitle={`${plotProfitability.length} plots • Average ROI ${formatPercent(averageROI)}`}
        defaultOpen={false}
      >
        <DataTable
          headers={[
            { key: 'plot', label: 'Plot' },
            { key: 'farmer', label: 'Farmer' },
            { key: 'crop', label: 'Crop' },
            { key: 'area', label: 'Area', align: 'right' },
            { key: 'revenue', label: 'Revenue/ha', align: 'right' },
            { key: 'cost', label: 'Cost/ha', align: 'right' },
            { key: 'margin', label: 'Net Margin', align: 'right' },
            { key: 'roi', label: 'ROI', align: 'center' },
            { key: 'status', label: 'Status', align: 'center' },
          ]}
          data={plotProfitability}
          renderRow={(plot: ProfitabilityData) => {
            const status = getStatusColor(plot.status);
            return (
              <tr key={plot.plotId} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{plot.plotName}</td>
                <td className="px-4 py-3 text-gray-600">{plot.farmerName}</td>
                <td className="px-4 py-3 text-gray-600">{plot.crop}</td>
                <td className="px-4 py-3 text-right text-gray-600">{formatNumber(plot.area)} ha</td>
                <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(plot.revenuePerHa)}</td>
                <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(plot.costPerHa)}</td>
                <td className={`px-4 py-3 text-right font-medium ${
                  plot.netMargin >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(plot.netMargin)}
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                    {formatPercent(plot.roi)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                    {status.icon}
                  </span>
                </td>
              </tr>
            );
          }}
        />
      </SectionCard>
    </div>
  );

  // =========================================================================
  // RENDER OPERATIONS (FARMERS VIEW)
  // =========================================================================
  const renderFarmersView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Farmers</h2>
          <p className="text-sm text-gray-500 mt-1">{filteredFarmers.length} registered farmers</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={filters.search}
              onChange={e => setFilters({ ...filters, search: e.target.value })}
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
            />
          </div>
          <button
            onClick={() => handlePrint('analysis')}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Print"
          >
            <Printer size={18} />
          </button>
        </div>
      </div>

      {/* Farmers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFarmers.map(farmer => {
          const farmerPlots = plotProfitability.filter(p => p.farmerId === farmer.id);
          const farmerROI = farmerPlots.length > 0 
            ? farmerPlots.reduce((sum, p) => sum + p.roi, 0) / farmerPlots.length 
            : 0;
          const status = getStatusColor(
            farmerROI > 0.2 ? 'profitable' : farmerROI > 0 ? 'at-risk' : 'loss'
          );

          return (
            <motion.div
              key={farmer.id}
              whileHover={{ scale: 1.02 }}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                      {farmer.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{farmer.name}</h3>
                      <p className="text-xs text-gray-500">{farmer.fydId}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                    {status.icon} {formatPercent(farmerROI)}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin size={14} className="text-gray-400" />
                    <span>{farmer.region} • {farmer.zone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User size={14} className="text-gray-400" />
                    <span>{farmer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar size={14} className="text-gray-400" />
                    <span>Registered on {formatDate(farmer.registrationDate)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Plots</div>
                    <div className="text-lg font-semibold text-gray-900">{farmer.plots.length}</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">Area</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {formatNumber(farmer.plots.reduce((sum, p) => sum + p.area, 0))} ha
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {farmer.plots.slice(0, 2).map(plot => (
                    <div key={plot.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Leaf size={12} className="text-gray-400" />
                        <span className="text-gray-600">{plot.name}</span>
                      </div>
                      <span className="font-medium text-gray-900">{plot.crop}</span>
                    </div>
                  ))}
                  {farmer.plots.length > 2 && (
                    <div className="text-xs text-gray-500 text-center pt-1">
                      +{farmer.plots.length - 2} others
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                  <button
                    onClick={() => setSelectedFarmerId(farmer.id)}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => {
                      setSelectedFarmerId(farmer.id);
                      setActiveOperationTab('analysis');
                    }}
                    className="px-3 py-2 bg-gray-50 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Analysis
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // RENDER OPERATIONS (ANALYSIS VIEW)
  // =========================================================================
  const renderAnalysisView = () => {
    const defaultConfig = costConfigs.find(c => c.isDefault) || costConfigs[0];
    const currentCosts = defaultConfig.costs;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Profitability Analysis</h2>
            <p className="text-sm text-gray-500 mt-1">
              {selectedFarmer ? `Farmer: ${selectedFarmer.name}` : 'All farmers'}
            </p>
          </div>
          <FarmerSelector
            farmers={farmers}
            selectedFarmerId={selectedFarmerId}
            onSelect={setSelectedFarmerId}
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            title="Average ROI"
            value={formatPercent(averageROI)}
            icon={<Target size={20} />}
            color={averageROI > 0.2 ? 'green' : averageROI > 0 ? 'yellow' : 'red'}
          />
          <StatCard
            title="Total Area"
            value={`${formatNumber(totalArea)} ha`}
            subtitle={`${totalPlots} plots`}
            icon={<Map size={20} />}
            color="blue"
          />
          <StatCard
            title="Total Revenue"
            value={formatCurrency(plotProfitability.reduce((sum, p) => sum + p.grossMargin, 0))}
            icon={<TrendingUp size={20} />}
            color="green"
          />
          <StatCard
            title="Total Cost"
            value={formatCurrency(plotProfitability.reduce((sum, p) => sum + (p.costPerHa * p.area), 0))}
            icon={<TrendingDown size={20} />}
            color="red"
          />
        </div>

        {/* Cost Structure */}
        <SectionCard title="Cost Structure (ETB/ha)" subtitle="Default Configuration">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Fixed Costs</h4>
              <div className="space-y-2">
                {Object.entries(currentCosts.fixedCosts).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-gray-200 flex justify-between font-medium">
                  <span>Total Fixed Costs</span>
                  <span className="text-blue-600">
                    {formatCurrency(Object.values(currentCosts.fixedCosts).reduce((a, b) => a + b, 0))}
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-3">Variable Costs</h4>
              <div className="space-y-2">
                {Object.entries(currentCosts.variableCosts).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-gray-200 flex justify-between font-medium">
                  <span>Total Variable Costs</span>
                  <span className="text-blue-600">
                    {formatCurrency(Object.values(currentCosts.variableCosts).reduce((a, b) => a + b, 0))}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-gray-50 rounded-lg flex justify-between items-center">
            <span className="font-semibold text-gray-900">Total Cost per Hectare</span>
            <span className="text-xl font-bold text-blue-600">
              {formatCurrency(
                Object.values(currentCosts.fixedCosts).reduce((a, b) => a + b, 0) +
                Object.values(currentCosts.variableCosts).reduce((a, b) => a + b, 0)
              )}
            </span>
          </div>
        </SectionCard>

        {/* Profitability Table */}
        <SectionCard
          title="Plot Analysis"
          subtitle="Click on a plot to view details"
        >
          <DataTable
            headers={[
              { key: 'plot', label: 'Plot' },
              { key: 'farmer', label: 'Farmer' },
              { key: 'crop', label: 'Crop' },
              { key: 'area', label: 'Area', align: 'right' },
              { key: 'revenue', label: 'Revenue', align: 'right' },
              { key: 'costs', label: 'Costs', align: 'right' },
              { key: 'margin', label: 'Margin', align: 'right' },
              { key: 'roi', label: 'ROI', align: 'center' },
              { key: 'breakeven', label: 'Break-even', align: 'right' },
              { key: 'status', label: 'Status', align: 'center' },
            ]}
            data={plotProfitability}
            renderRow={(plot: ProfitabilityData) => {
              const status = getStatusColor(plot.status);
              return (
                <tr key={plot.plotId} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-4 py-3 font-medium text-gray-900">{plot.plotName}</td>
                  <td className="px-4 py-3 text-gray-600">{plot.farmerName}</td>
                  <td className="px-4 py-3 text-gray-600">{plot.crop}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatNumber(plot.area)} ha</td>
                  <td className="px-4 py-3 text-right text-green-600 font-medium">{formatCurrency(plot.grossMargin)}</td>
                  <td className="px-4 py-3 text-right text-red-600 font-medium">{formatCurrency(plot.costPerHa * plot.area)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${
                    plot.netMargin >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(plot.netMargin)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                      {formatPercent(plot.roi)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatNumber(plot.breakEvenYield, 2)} t/ha</td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-xl">{status.icon}</span>
                  </td>
                </tr>
              );
            }}
          />
        </SectionCard>
      </div>
    );
  };

  // =========================================================================
  // RENDER INVENTORY
  // =========================================================================
  const renderInventoryView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Inventory Management</h2>
          <p className="text-sm text-gray-500 mt-1">Harvests, inputs, and equipment</p>
        </div>
        <div className="flex items-center gap-3">
          <FarmerSelector
            farmers={farmers}
            selectedFarmerId={selectedFarmerId}
            onSelect={setSelectedFarmerId}
          />
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['activity', 'inputs', 'equipment'] as InventoryTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveInventoryTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeInventoryTab === tab
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab === 'activity' ? 'Activities' : tab === 'inputs' ? 'Inputs' : 'Equipment'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activities Tab */}
      {activeInventoryTab === 'activity' && (
        <SectionCard
          title="Activity Overview"
          subtitle={`${filteredInventory.length} activities • Total ${formatCurrency(totalInventoryValue)}`}
        >
          <DataTable
            headers={[
              { key: 'farmer', label: 'Farmer' },
              { key: 'product', label: 'Product' },
              { key: 'bags', label: 'Bags', align: 'right' },
              { key: 'weight', label: 'Weight (kg)', align: 'right' },
              { key: 'quality', label: 'Quality' },
              { key: 'location', label: 'Location' },
              { key: 'date', label: 'Date' },
              { key: 'status', label: 'Status', align: 'center' },
              { key: 'actions', label: '', align: 'center' },
            ]}
            data={filteredInventory}
            renderRow={(item: InventoryItem) => {
              const status = getInventoryStatusColor(item.status);
              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{item.farmerName}</td>
                  <td className="px-4 py-3 text-gray-600">{item.product}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{item.bags}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatNumber(item.totalWeight)}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                      {item.quality}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.location}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(item.date)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                      {item.status === 'stock' ? 'In Stock' : item.status === 'sold' ? 'Sold' : 'Reserved'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleDelete('inventory', item.id)}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            }}
          />
        </SectionCard>
      )}

      {/* Inputs Tab */}
      {activeInventoryTab === 'inputs' && (
        <SectionCard
          title="Input Inventory"
          subtitle={`${inputItems.length} products • Total Value ${formatCurrency(
            inputItems.reduce((sum, i) => sum + (i.qty * i.pricePerUnit), 0)
          )}`}
        >
          <DataTable
            headers={[
              { key: 'item', label: 'Product' },
              { key: 'category', label: 'Category' },
              { key: 'qty', label: 'Quantity', align: 'right' },
              { key: 'unit', label: 'Unit' },
              { key: 'price', label: 'Unit Price', align: 'right' },
              { key: 'total', label: 'Total Value', align: 'right' },
              { key: 'supplier', label: 'Supplier' },
              { key: 'status', label: 'Status', align: 'center' },
              { key: 'actions', label: '', align: 'center' },
            ]}
            data={inputItems}
            renderRow={(item: InputItem) => {
              const status = getInputStatusColor(item.status);
              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{item.item}</td>
                  <td className="px-4 py-3 text-gray-600">{item.category}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{item.qty}</td>
                  <td className="px-4 py-3 text-gray-600">{item.unit}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(item.pricePerUnit)}</td>
                  <td className="px-4 py-3 text-right font-medium text-blue-600">
                    {formatCurrency(item.qty * item.pricePerUnit)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.supplier}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                      {item.status === 'available' ? 'Available' : 
                       item.status === 'low' ? 'Low Stock' : 
                       item.status === 'out' ? 'Out of Stock' : 'Expired'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleDelete('input', item.id)}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            }}
          />
        </SectionCard>
      )}

      {/* Equipment Tab */}
      {activeInventoryTab === 'equipment' && (
        <SectionCard
          title="Equipment Inventory"
          subtitle={`${equipmentItems.length} equipment • Estimated Value ${formatCurrency(
            equipmentItems.reduce((sum, e) => sum + (e.currentValue || e.purchasePrice || 0), 0)
          )}`}
        >
          <DataTable
            headers={[
              { key: 'name', label: 'Equipment' },
              { key: 'type', label: 'Type' },
              { key: 'qty', label: 'Quantity', align: 'right' },
              { key: 'condition', label: 'Condition' },
              { key: 'location', label: 'Location' },
              { key: 'lastMaint', label: 'Last Maintenance' },
              { key: 'status', label: 'Status', align: 'center' },
              { key: 'actions', label: '', align: 'center' },
            ]}
            data={equipmentItems}
            renderRow={(item: EquipmentItem) => {
              const status = getEquipmentStatusColor(item.status);
              return (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{item.name}</div>
                    {item.model && <div className="text-xs text-gray-500">{item.model}</div>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.type}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{item.qty}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      item.condition === 'Excellent' ? 'bg-green-100 text-green-700' :
                      item.condition === 'Good' ? 'bg-blue-100 text-blue-700' :
                      item.condition === 'Fair' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {item.condition}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.location}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(item.lastMaintenance)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                      {item.status === 'operational' ? 'Operational' :
                       item.status === 'available' ? 'Available' :
                       item.status === 'maintenance' ? 'In Maintenance' : 'Out of Service'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleDelete('equipment', item.id)}
                      className="p-1 hover:bg-red-100 text-gray-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            }}
          />
        </SectionCard>
      )}
    </div>
  );

  // =========================================================================
  // MAIN RENDER
  // =========================================================================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toasts */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        <AnimatePresence>
          {toasts.map(toast => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setItemToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Confirm Deletion"
        message="This action is irreversible. Are you sure you want to delete this item?"
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">FINANCE & OPERATIONS</h1>
          <p className="text-sm text-gray-500 mt-1">Agricultural Profitability Analysis Tool</p>
        </div>

        {/* Navigation */}
        <div className="flex gap-2 mb-6 bg-white p-1 rounded-lg shadow-sm">
          {[
            { id: 'dashboard', icon: PieChart, label: 'Dashboard' },
            { id: 'operations', icon: Calculator, label: 'Profitability' },
            { id: 'inventory', icon: Package, label: 'Inventory' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id as FinanceSection)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeSection === 'dashboard' && renderDashboard()}
          {activeSection === 'operations' && (
            <div>
              {/* Operations Tabs */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setActiveOperationTab('farmers')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeOperationTab === 'farmers'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Users size={16} className="inline mr-2" />
                  Farmers
                </button>
                <button
                  onClick={() => setActiveOperationTab('analysis')}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    activeOperationTab === 'analysis'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <BarChart3 size={16} className="inline mr-2" />
                  Analysis
                </button>
              </div>

              {activeOperationTab === 'farmers' && renderFarmersView()}
              {activeOperationTab === 'analysis' && renderAnalysisView()}
            </div>
          )}
          {activeSection === 'inventory' && renderInventoryView()}
        </div>
      </div>
    </div>
  );
}