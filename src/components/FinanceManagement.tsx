import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  PieChart, Calculator, Package, Search, BarChart3, Users, RefreshCw, Grid, Map, Layers, 
  Edit3, Save, TrendingUp, TrendingDown, Plus, X, FileText, Printer, Trash2
} from 'lucide-react';

// ============================================================================
// 1. TYPES
// ============================================================================

type FinanceSection = 'dashboard' | 'operations' | 'inventory';
type OperationTab = 'search' | 'calculator';
type InventoryTab = 'harvests' | 'inputs' | 'equipment';
type AnalysisStatus = 'profitable' | 'at-risk' | 'loss';
type TransactionType = 'expense' | 'revenue';

interface Transaction {
  id: number;
  type: TransactionType;
  category: string;
  name: string;
  amount: number;
  date: string;
  farmerName?: string;
}

interface Plot {
  id: string;
  name: string;
  crop: string;
  variety: string;
  status: 'active' | 'fallow' | 'harvested';
  locationName: string;
  area: number;
}

interface Farmer {
  id: string;
  name: string;
  fydId: string;
  region: string;
  zone: string;
  plots: Plot[];
  customPrices?: Record<string, number>;
}

interface ProfitabilityData {
  farmerId: string;
  grossMargin: number;
  netMargin: number;
  roi: number;
  breakEvenYield: number;
  actualYield: number;
  status: AnalysisStatus;
}

interface CostStructure {
  fixedCosts: {
    landRent: number;
    insurance: number;
    depreciation: number;
    taxes: number;
  };
  variableCosts: {
    seeds: number;
    fertilizer: number;
    pesticide: number;
    irrigation: number;
    labor: number;
    transport: number;
    packaging: number;
  };
}

interface PriceConfig {
  crop: string;
  defaultPrice: number;
  customPrices: Record<string, number>;
}

interface InventoryItem {
  id: number;
  farmerName: string;
  product: string;
  bags: number;
  totalWeight: number;
  quality: string;
  location: string;
  status: 'stock' | 'sold';
  date: string;
}

// New type for editable inventory row
interface EditableInventoryRow {
  id: number;
  farmerName: string;
  product: string;
  bags: number;
  totalWeight: number;
  quality: string;
  location: string;
  status: 'stock' | 'sold';
  date: string;
}

// ============================================================================
// 2. SAMPLE DATA
// ============================================================================

const SAMPLE_PLOTS: Plot[] = [
  { id: 'PL-001', name: 'North Field', crop: 'Coffee', variety: 'Arabica', status: 'active', locationName: 'Oromia Zone A', area: 2.5 },
  { id: 'PL-002', name: 'East Field', crop: 'Maize', variety: 'BH-540', status: 'active', locationName: 'Oromia Zone B', area: 4.0 },
  { id: 'PL-003', name: 'South Field', crop: 'Coffee', variety: 'Typica', status: 'active', locationName: 'SNNPR Zone C', area: 2.8 },
];

const SAMPLE_FARMERS: Farmer[] = [
  { id: 'F1', name: 'Abebe Kebede', fydId: 'FYD-2024-001', region: 'Oromia', zone: 'Limmu', plots: [SAMPLE_PLOTS[0]], customPrices: { 'Coffee': 28000 } },
  { id: 'F2', name: 'Tadesse Birhanu', fydId: 'FYD-2024-002', region: 'Oromia', zone: 'Jimma', plots: [SAMPLE_PLOTS[1]], customPrices: {} },
  { id: 'F3', name: 'Almaz Tadesse', fydId: 'FYD-2024-003', region: 'SNNPR', zone: 'Kaffa', plots: [SAMPLE_PLOTS[2]], customPrices: { 'Coffee': 32000 } },
];

const DEFAULT_PRICES: PriceConfig[] = [
  { crop: 'Coffee', defaultPrice: 25000, customPrices: {} },
  { crop: 'Maize', defaultPrice: 15000, customPrices: {} },
  { crop: 'Teff', defaultPrice: 22000, customPrices: {} },
  { crop: 'Wheat', defaultPrice: 18500, customPrices: {} },
  { crop: 'Beans', defaultPrice: 18000, customPrices: {} },
];

const SAMPLE_TRANSACTIONS: Transaction[] = [
  // Abebe Kebede transactions
  { id: 1, type: 'expense', category: 'Inputs', name: 'Maize Seeds', amount: 25000, date: '2026-02-01', farmerName: 'Abebe Kebede' },
  { id: 2, type: 'revenue', category: 'Crop Sale', name: 'Coffee Arabica Sale', amount: 85000, date: '2026-02-01', farmerName: 'Abebe Kebede' },
  { id: 3, type: 'expense', category: 'Labor', name: 'Labor Wages', amount: 30000, date: '2026-01-28', farmerName: 'Abebe Kebede' },
  { id: 4, type: 'revenue', category: 'Crop Sale', name: 'Maize Sale', amount: 45000, date: '2026-01-25', farmerName: 'Abebe Kebede' },
  // Tadesse Birhanu transactions
  { id: 5, type: 'expense', category: 'Fertilizer', name: 'NPK Fertilizer', amount: 18000, date: '2026-01-20', farmerName: 'Tadesse Birhanu' },
  { id: 6, type: 'revenue', category: 'Crop Sale', name: 'Teff Sale', amount: 65000, date: '2026-02-10', farmerName: 'Tadesse Birhanu' },
  { id: 7, type: 'expense', category: 'Inputs', name: 'Herbicide', amount: 12000, date: '2026-01-15', farmerName: 'Tadesse Birhanu' },
  // Almaz Tadesse transactions
  { id: 8, type: 'revenue', category: 'Crop Sale', name: 'Corn Sale', amount: 55000, date: '2026-02-05', farmerName: 'Almaz Tadesse' },
  { id: 9, type: 'expense', category: 'Labor', name: 'Harvest Labor', amount: 20000, date: '2026-01-30', farmerName: 'Almaz Tadesse' },
  { id: 10, type: 'expense', category: 'Equipment', name: 'Sprayer Rental', amount: 8000, date: '2026-01-25', farmerName: 'Almaz Tadesse' },
  // General transactions (no specific farmer)
  { id: 11, type: 'expense', category: 'Administrative', name: 'Office Supplies', amount: 5000, date: '2026-02-08' },
  { id: 12, type: 'revenue', category: 'Other', name: 'Consulting Fee', amount: 15000, date: '2026-02-03' },
];

const SAMPLE_INVENTORY: InventoryItem[] = [
  { id: 1, farmerName: 'Abebe Bekele', product: 'Coffee Arabica', bags: 25, totalWeight: 2500, quality: 'Grade 1', location: 'Warehouse A', status: 'stock', date: '2026-02-10' },
  { id: 2, farmerName: 'Tigist Alemu', product: 'Teff Magna', bags: 50, totalWeight: 5000, quality: 'Premium', location: 'Warehouse B', status: 'stock', date: '2026-02-08' },
  { id: 3, farmerName: 'Dawit Yohannes', product: 'Corn BH-540', bags: 18, totalWeight: 1800, quality: 'Standard', location: 'Warehouse A', status: 'sold', date: '2026-02-05' },
];

// ============================================================================
// 3. STYLES
// ============================================================================

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    maxWidth: '1600px',
    margin: '0 auto',
    background: '#ffffff',
    minHeight: 'calc(100vh - 80px)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e3a5f',
    margin: 0,
  },
  subtitle: {
    fontSize: '14px',
    color: '#64748b',
    margin: '4px 0 0',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 20px rgba(30, 58, 95, 0.08)',
    marginBottom: '20px',
  },
  glassCard: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '16px',
    padding: '24px',
    color: 'black',
  },
  navContainer: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    background: 'white',
    padding: '8px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  navButton: {
    padding: '12px 20px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
  },
  tabContainer: {
    display: 'flex',
    gap: '4px',
    background: '#f1f5f9',
    padding: '4px',
    borderRadius: '8px',
    marginBottom: '20px',
  },
  tabButton: {
    flex: 1,
    padding: '10px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    background: 'white',
    cursor: 'pointer',
    boxSizing: 'border-box',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #1e3a5f 0%, #2c5282 100%)',
    color: 'white',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  secondaryButton: {
    background: 'white',
    color: '#1e3a5f',
    border: '2px solid #1e3a5f',
    padding: '12px 20px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  expenseButton: {
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  revenueButton: {
    background: '#dcfce7',
    color: '#16a34a',
    border: 'none',
    padding: '14px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  badge: {
    padding: '4px 10px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '600',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    textAlign: 'left',
    padding: '12px',
    background: '#f8fafc',
    color: '#64748b',
    fontWeight: '600',
    borderBottom: '2px solid #e2e8f0',
  },
  td: {
    padding: '12px',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e3a5f',
  },
  progressBar: {
    height: '12px',
    background: '#e2e8f0',
    borderRadius: '6px',
    overflow: 'hidden',
  },
};

const getNavButtonStyle = (active: boolean): React.CSSProperties => ({
  ...styles.navButton,
  background: active ? '#1e3a5f' : 'transparent',
  color: active ? 'white' : '#64748b',
  fontWeight: active ? '600' : '500',
});

const getTabButtonStyle = (active: boolean): React.CSSProperties => ({
  ...styles.tabButton,
  background: active ? 'white' : 'transparent',
  color: active ? '#1e3a5f' : '#64748b',
  fontWeight: active ? '600' : '500',
});

const getBadgeStyle = (bgColor: string, textColor: string = 'white'): React.CSSProperties => ({
  ...styles.badge,
  background: bgColor,
  color: textColor,
});

const getStatusColor = (status: AnalysisStatus): { bg: string; text: string } => {
  switch (status) {
    case 'profitable': return { bg: '#dcfce7', text: '#16a34a' };
    case 'at-risk': return { bg: '#fef3c7', text: '#d97706' };
    case 'loss': return { bg: '#fee2e2', text: '#dc2626' };
  }
};

// ============================================================================
// 4. MAIN COMPONENT
// ============================================================================

export default function FinanceManagement() {
  // State
  const [activeSection, setActiveSection] = useState<FinanceSection>('dashboard');
  const [activeOperationTab, setActiveOperationTab] = useState<OperationTab>('search');
  const [activeInventoryTab, setActiveInventoryTab] = useState<InventoryTab>('harvests');
  const [inventoryFarmerFilter, setInventoryFarmerFilter] = useState<string>('all');
  const [dashboardFarmerFilter, setDashboardFarmerFilter] = useState<string>('all');
  const [showFarmerTable, setShowFarmerTable] = useState(false);

  // Search and selection
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const [priceConfigs, setPriceConfigs] = useState<PriceConfig[]>(DEFAULT_PRICES);
  const [editingPrices, setEditingPrices] = useState(false);
  
  // Transactions
  const [transactions, setTransactions] = useState<Transaction[]>(SAMPLE_TRANSACTIONS);
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'expense' | 'revenue'>('all');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showRevenueForm, setShowRevenueForm] = useState(false);
  const [newTransaction, setNewTransaction] = useState({ category: '', name: '', amount: '', date: '' });
  
  // Budget
  const [totalBudget] = useState(270000);
  const [simulatedExpenses] = useState([{ name: 'Fertilization', amount: 40000 }]);
  
  // Calculator inputs
  const [calcInputs, setCalcInputs] = useState<CostStructure>({
    fixedCosts: { landRent: 5000, insurance: 1000, depreciation: 4000, taxes: 2000 },
    variableCosts: { seeds: 15000, fertilizer: 18000, pesticide: 8000, irrigation: 5000, labor: 25000, transport: 3000, packaging: 2000 },
  });

  // Inventory state for editable table
  const [inventoryItems, setInventoryItems] = useState<EditableInventoryRow[]>(
    SAMPLE_INVENTORY.map(item => ({ ...item }))
  );
  
  // Extract unique farmers from inventory (after inventoryItems is declared)
  const farmerData: Record<string, { id: string; phone: string }> = {
    'Abebe Bekele': { id: 'ETH-8829-1029-XX', phone: '+251 91 123 4567' },
    'Tigist Alemu': { id: 'ETH-1102-3948-AB', phone: '+251 92 234 5678' },
    'Dawit Yohannes': { id: 'ETH-3321-9988-CC', phone: '+251 93 456 7890' },
  };
  const farmerNames = [...new Set(inventoryItems.map(item => item.farmerName))];
  const farmers = farmerNames.map(name => ({
    name,
    id: farmerData[name]?.id || `ETH-XXXX-XXXX-XX`,
    phone: farmerData[name]?.phone || '+251 XX XXX XXXX',
    plots: inventoryItems.filter(i => i.farmerName === name).length,
    totalHa: inventoryItems.filter(i => i.farmerName === name).reduce((sum, i) => sum + (i.totalWeight || 0), 0) / 1000
  }));

  const [editingInventory, setEditingInventory] = useState(false);
  const [newInventoryRow, setNewInventoryRow] = useState<Partial<EditableInventoryRow>>({});
  
  // Input inventory state
  const [inputInventory, setInputInventory] = useState([
    { id: 1, item: 'NPK Fertilizer', category: 'Fertilizer', qty: 500, unit: '50kg', price: 2500, supplier: 'EthioAgri', status: 'available' },
    { id: 2, item: 'Urea', category: 'Fertilizer', qty: 300, unit: '50kg', price: 1800, supplier: 'EthioAgri', status: 'available' },
    { id: 3, item: 'Maize Seeds BH-540', category: 'Seeds', qty: 150, unit: '10kg', price: 3500, supplier: 'SeedCo', status: 'low' },
    { id: 4, item: 'Coffee Arabica Seeds', category: 'Seeds', qty: 80, unit: '5kg', price: 4500, supplier: 'SeedCo', status: 'available' },
    { id: 5, item: 'Pesticide - Copper', category: 'Pesticide', qty: 45, unit: '1L', price: 1200, supplier: 'CropPro', status: 'available' },
  ]);
  const [newInputRow, setNewInputRow] = useState<Partial<typeof inputInventory[0]>>({});
  
  // Equipment inventory state
  const [equipmentInventory, setEquipmentInventory] = useState([
    { id: 1, equip: 'Tractor - John Deere', type: 'Machinery', qty: 2, condition: 'Good', location: 'Main Shed', lastMaint: '2026-01-15', status: 'operational' },
    { id: 2, equip: 'Sprayer - Mechanical', type: 'Machinery', qty: 5, condition: 'Fair', location: 'Warehouse B', lastMaint: '2025-12-20', status: 'operational' },
    { id: 3, equip: 'Irrigation Pump', type: 'Irrigation', qty: 8, condition: 'Good', location: 'Pump House', lastMaint: '2026-02-01', status: 'operational' },
    { id: 4, equip: 'Harvesting Sickle', type: 'Hand Tool', qty: 45, condition: 'Good', location: 'Tool Room', lastMaint: '2026-01-10', status: 'available' },
    { id: 5, equip: 'Storage Silo - 10t', type: 'Storage', qty: 3, condition: 'Excellent', location: 'Warehouse A', lastMaint: '2025-11-05', status: 'operational' },
  ]);
  const [newEquipmentRow, setNewEquipmentRow] = useState<Partial<typeof equipmentInventory[0]>>({});
  
  // Farmer cost configuration state
  const [selectedFarmerCostConfig, setSelectedFarmerCostConfig] = useState<string | 'all'>('all');
  const [farmerCostConfigs, setFarmerCostConfigs] = useState<Record<string, CostStructure>>({});
  const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
  
  // Computed values - use current cost config based on selected farmer
  const currentCostConfig = selectedFarmerCostConfig === 'all' ? calcInputs : (farmerCostConfigs[selectedFarmerCostConfig] || calcInputs);
  const totalFixedCosts = Object.values(currentCostConfig.fixedCosts).reduce((a, b) => a + b, 0);
  const totalVariableCosts = Object.values(currentCostConfig.variableCosts).reduce((a, b) => a + b, 0);
  const totalCostsPerHa = totalFixedCosts + totalVariableCosts;

  const totalSpent = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalRevenue = transactions.filter(t => t.type === 'revenue').reduce((sum, t) => sum + t.amount, 0);
  const totalProjected = simulatedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const available = totalBudget - totalSpent - totalProjected;
  const spentPercent = Math.min((totalSpent / totalBudget) * 100, 100);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    
    // Filter by farmer if selected
    if (selectedFarmerId) {
      const farmer = SAMPLE_FARMERS.find(f => f.id === selectedFarmerId);
      if (farmer) {
        filtered = filtered.filter(t => t.farmerName === farmer.name || !t.farmerName);
      }
    }
    
    // Filter by transaction type
    if (transactionFilter !== 'all') {
      filtered = filtered.filter(t => t.type === transactionFilter);
    }
    
    return filtered;
  }, [transactions, transactionFilter, selectedFarmerId]);

  // Filter farmers based on search
  const filteredFarmers = useMemo(() => {
    if (!searchQuery) return SAMPLE_FARMERS;
    const query = searchQuery.toLowerCase();
    return SAMPLE_FARMERS.filter(f => 
      f.name.toLowerCase().includes(query) ||
      f.fydId.toLowerCase().includes(query) ||
      f.plots.some(p => p.name.toLowerCase().includes(query) || p.crop.toLowerCase().includes(query))
    );
  }, [searchQuery]);

  // Get price for a farmer/crop combination
  const getPrice = (farmerId: string, crop: string): number => {
    const farmer = SAMPLE_FARMERS.find(f => f.id === farmerId);
    const config = priceConfigs.find(c => c.crop === crop);
    if (farmer?.customPrices?.[crop]) {
      return farmer.customPrices[crop];
    }
    return config?.defaultPrice || 25000;
  };

  // Calculate profitability for a farmer
  const calculateProfitability = (farmer: Farmer): ProfitabilityData => {
    const totalArea = farmer.plots.reduce((sum, p) => sum + p.area, 0);
    const avgYield = farmer.plots.reduce((sum, p) => {
      const baseYield = p.crop === 'Coffee' ? 3.0 : p.crop === 'Maize' ? 4.5 : 3.0;
      return sum + (baseYield * p.area);
    }, 0) / totalArea;
    
    const revenue = farmer.plots.reduce((sum, p) => {
      const price = getPrice(farmer.id, p.crop);
      const baseYield = p.crop === 'Coffee' ? 3.0 : p.crop === 'Maize' ? 4.5 : 3.0;
      return sum + (price * baseYield * p.area);
    }, 0);
    
    const costs = totalCostsPerHa * totalArea;
    const grossMargin = revenue;
    const netMargin = revenue - costs;
    const roi = costs > 0 ? (netMargin / costs) : 0;
    const breakEvenYield = totalCostsPerHa / getPrice(farmer.id, farmer.plots[0]?.crop || 'Maize');
    
    return {
      farmerId: farmer.id,
      grossMargin,
      netMargin,
      roi,
      breakEvenYield,
      actualYield: avgYield,
      status: roi > 0.2 ? 'profitable' : roi > 0 ? 'at-risk' : 'loss',
    };
  };

  // Update custom price for a farmer
  const updateFarmerPrice = (farmerId: string, crop: string, price: number) => {
    setPriceConfigs(prev => prev.map(config => {
      if (config.crop === crop) {
        return { ...config, customPrices: { ...config.customPrices, [farmerId]: price } };
      }
      return config;
    }));
  };

  // Inventory management functions
  const handleAddInventoryRow = () => {
    if (!newInventoryRow.farmerName || !newInventoryRow.product) return;
    const newRow: EditableInventoryRow = {
      id: Date.now(),
      farmerName: newInventoryRow.farmerName || '',
      product: newInventoryRow.product || '',
      bags: newInventoryRow.bags || 0,
      totalWeight: newInventoryRow.totalWeight || 0,
      quality: newInventoryRow.quality || 'Standard',
      location: newInventoryRow.location || 'Warehouse A',
      status: newInventoryRow.status || 'stock',
      date: newInventoryRow.date || new Date().toISOString().split('T')[0],
    };
    setInventoryItems([...inventoryItems, newRow]);
    setNewInventoryRow({});
  };

  const handleDeleteInventoryRow = (id: number) => {
    setInventoryItems(inventoryItems.filter(item => item.id !== id));
  };

  const handleUpdateInventoryRow = (id: number, field: keyof EditableInventoryRow, value: string | number) => {
    setInventoryItems(inventoryItems.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Input inventory handlers
  const handleAddInputRow = () => {
    if (!newInputRow.item || !newInputRow.category) return;
    const newRow = {
      id: Date.now(),
      item: newInputRow.item || '',
      category: newInputRow.category || '',
      qty: newInputRow.qty || 0,
      unit: newInputRow.unit || 'unit',
      price: newInputRow.price || 0,
      supplier: newInputRow.supplier || '',
      status: newInputRow.status || 'available',
    };
    setInputInventory([...inputInventory, newRow]);
    setNewInputRow({});
  };

  const handleUpdateInputRow = (id: number, field: string, value: string | number) => {
    setInputInventory(inputInventory.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleDeleteInputRow = (id: number) => {
    setInputInventory(inputInventory.filter(item => item.id !== id));
  };

  // Equipment inventory handlers
  const handleAddEquipmentRow = () => {
    if (!newEquipmentRow.equip || !newEquipmentRow.type) return;
    const newRow = {
      id: Date.now(),
      equip: newEquipmentRow.equip || '',
      type: newEquipmentRow.type || '',
      qty: newEquipmentRow.qty || 0,
      condition: newEquipmentRow.condition || 'Good',
      location: newEquipmentRow.location || '',
      lastMaint: newEquipmentRow.lastMaint || new Date().toISOString().split('T')[0],
      status: newEquipmentRow.status || 'operational',
    };
    setEquipmentInventory([...equipmentInventory, newRow]);
    setNewEquipmentRow({});
  };

  const handleUpdateEquipmentRow = (id: number, field: string, value: string | number) => {
    setEquipmentInventory(equipmentInventory.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleDeleteEquipmentRow = (id: number) => {
    setEquipmentInventory(equipmentInventory.filter(item => item.id !== id));
  };

  // Calculate totals based on selected farmer or all (used in Calculator View)

  // Save configuration to Library folder
  const handleSaveConfiguration = () => {
    const timestamp = new Date().toISOString();
    const configName = `Cost Config ${new Date().toLocaleDateString()}`;
    const configData = {
      name: configName,
      date: timestamp,
      farmerId: selectedFarmerCostConfig,
      costs: selectedFarmerCostConfig === 'all' ? calcInputs : farmerCostConfigs[selectedFarmerCostConfig] || calcInputs,
      prices: priceConfigs,
    };
    
    // Save to localStorage for FinanceManagement history
    const existingConfigs = JSON.parse(localStorage.getItem('agrospace_finance_configs') || '[]');
    existingConfigs.push(configData);
    localStorage.setItem('agrospace_finance_configs', JSON.stringify(existingConfigs));
    
    // Save to Library folder structure
    const libraryFolders = JSON.parse(localStorage.getItem('agrospace_library_folders') || '[]');
    const configsFolder = libraryFolders.find((f: any) => f.name === 'Cost Configurations');
    const folderId = configsFolder ? configsFolder.id : 'cost_configs';
    
    // Create folder if it doesn't exist
    if (!configsFolder) {
      const newFolder = {
        id: 'cost_configs',
        name: 'Cost Configurations',
        type: 'folder' as const,
        createdAt: timestamp,
        parentId: null,
      };
      libraryFolders.push(newFolder);
      localStorage.setItem('agrospace_library_folders', JSON.stringify(libraryFolders));
    }
    
    // Save to Library documents
    const libraryDoc = {
      id: `config_${Date.now()}`,
      title: configName,
      type: 'Cost Configuration',
      folderId: folderId,
      category: 'Admin' as const,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: 'draft' as const,
      author: 'Finance System',
      size: JSON.stringify(configData).length,
      content: JSON.stringify(configData, null, 2),
    };
    
    // Save to Library in localStorage
    const existingLibraryDocs = JSON.parse(localStorage.getItem('agrospace_library_docs') || '[]');
    existingLibraryDocs.push(libraryDoc);
    localStorage.setItem('agrospace_library_docs', JSON.stringify(existingLibraryDocs));
    
    setShowSaveConfirmation(true);
    setTimeout(() => setShowSaveConfirmation(false), 3000);
  };

  // Print dashboard - enhanced version
  const handlePrintDashboard = (section?: 'dashboard' | 'expenses' | 'revenue') => {
    const printContent = document.createElement('div');
    const title = section === 'expenses' ? 'Expenses Report' : section === 'revenue' ? 'Revenue Report' : 'Finance Dashboard Report';
    
    let content = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e3a5f;">
        <h1 style="font-size: 24px; margin-bottom: 8px;">${title}</h1>
        <p style="font-size: 12px; color: #64748b; margin-bottom: 20px;">Generated on ${new Date().toLocaleDateString()}</p>
    `;
    
    if (section === 'expenses' || !section) {
      const expenses = transactions.filter(t => t.type === 'expense');
      const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
      content += `
        <div style="margin-bottom: 20px; padding: 16px; background: #fee2e2; border-radius: 8px;">
          <h2 style="margin: 0 0 8px; color: #dc2626;">Total Expenses: ${totalExpenses.toLocaleString()} ETB</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Date</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Category</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Description</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e2e8f0;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${expenses.map(t => `
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.date}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.category}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.name}</td>
                <td style="padding: 12px; text-align: right; border-bottom: 1px solid #f1f5f9; color: #dc2626; font-weight: 600;">-${t.amount.toLocaleString()} ETB</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
    
    if (section === 'revenue' || !section) {
      const revenues = transactions.filter(t => t.type === 'revenue');
      const totalRevenue = revenues.reduce((sum, t) => sum + t.amount, 0);
      content += `
        <div style="margin-bottom: 20px; padding: 16px; background: #dcfce7; border-radius: 8px;">
          <h2 style="margin: 0 0 8px; color: #16a34a;">Total Revenue: ${totalRevenue.toLocaleString()} ETB</h2>
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Date</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Category</th>
              <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e2e8f0;">Description</th>
              <th style="padding: 12px; text-align: right; border-bottom: 2px solid #e2e8f0;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${revenues.map(t => `
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.date}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.category}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9;">${t.name}</td>
                <td style="padding: 12px; text-align: right; border-bottom: 1px solid #f1f5f9; color: #16a34a; font-weight: 600;">+${t.amount.toLocaleString()} ETB</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
    
    if (!section) {
      const netBalance = transactions.filter(t => t.type === 'revenue').reduce((sum, t) => sum + t.amount, 0) - 
                         transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      content += `
        <div style="margin-top: 20px; padding: 16px; background: ${netBalance >= 0 ? '#dcfce7' : '#fee2e2'}; border-radius: 8px;">
          <h2 style="margin: 0; color: ${netBalance >= 0 ? '#16a34a' : '#dc2626'};">Net Balance: ${netBalance.toLocaleString()} ETB</h2>
        </div>
      `;
    }
    
    content += '</div>';
    printContent.innerHTML = content;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title}</title>
            <style>
              @media print {
                body { margin: 0; }
              }
              body { font-family: Arial, sans-serif; }
            </style>
          </head>
          <body>${content}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Save transaction
  const handleSaveTransaction = (type: TransactionType) => {
    if (!newTransaction.category || !newTransaction.name || !newTransaction.amount || !newTransaction.date) return;
    const transaction: Transaction = {
      id: Date.now(),
      type,
      category: newTransaction.category,
      name: newTransaction.name,
      amount: parseFloat(newTransaction.amount),
      date: newTransaction.date,
    };
    setTransactions([transaction, ...transactions]);
    setNewTransaction({ category: '', name: '', amount: '', date: '' });
    setShowExpenseForm(false);
    setShowRevenueForm(false);
  };

  // =========================================================================
  // RENDER: DASHBOARD VIEW
  // =========================================================================
  const renderDashboard = () => (
    <div>
      {/* Farmer Filter for Dashboard */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
        <button
          onClick={() => setShowFarmerTable(!showFarmerTable)}
          style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #166534', fontSize: '14px', background: showFarmerTable ? '#166534' : 'white', color: showFarmerTable ? 'white' : '#166534', cursor: 'pointer' }}
        >
          👥 All Farmers ({farmers.length})
        </button>
        <select 
          value={dashboardFarmerFilter} 
          onChange={e => setDashboardFarmerFilter(e.target.value)}
          style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', background: 'white', minWidth: '200px' }}
        >
          <option value="all">All Plots</option>
          {[...new Set(inventoryItems.map(i => i.farmerName))].map(farmer => (
            <option key={farmer} value={farmer}>{farmer}</option>
          ))}
        </select>
      </div>

      {/* Farmer Table Modal */}
      {showFarmerTable && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', maxWidth: '800px', width: '90%', maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#064e3b' }}>Registered Farmers</h2>
              <button onClick={() => setShowFarmerTable(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Farmer Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>ID</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Phone</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Plots</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Total Ha</th>
                </tr>
              </thead>
              <tbody>
                {farmers.map((farmer, idx) => (
                  <tr key={idx} style={{ cursor: 'pointer', background: dashboardFarmerFilter === farmer.name ? '#f0fdf4' : 'white' }} onClick={() => { setDashboardFarmerFilter(farmer.name); setShowFarmerTable(false); }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>{farmer.name}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', fontFamily: 'monospace' }}>{farmer.id}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0' }}>{farmer.phone}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>{farmer.plots}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>{farmer.totalHa.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Print-only header */}
      <div className="print-header" style={{ display: 'none' }}>
        <h1 style={{ fontSize: '24px', color: '#1e3a5f' }}>Finance Dashboard Report</h1>
        <p style={{ fontSize: '12px', color: '#64748b' }}>Generated on {new Date().toLocaleDateString()}</p>
      </div>
      
      {/* Budget Indicator */}
      <div style={styles.glassCard}>
        <h3 style={{ margin: '0 0 20px', fontSize: '14px', opacity: 0.8 }}>EXPENSE TRACKING</h3>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
          <div>
            <p style={{ margin: '0 0 8px', fontSize: '12px', opacity: 0.7 }}>AVAILABLE</p>
            <p style={{ margin: 0, fontSize: '42px', fontWeight: '700' }}>{available.toLocaleString()} ETB</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 4px', fontSize: '14px', opacity: 0.8 }}>SPENT: <span style={{ color: '#fca5a5' }}>{totalSpent.toLocaleString()} ETB</span></p>
            <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>PROJECTED: <span style={{ color: '#fcd34d' }}>{totalProjected.toLocaleString()} ETB</span></p>
          </div>
        </div>
        
        <div style={styles.progressBar}>
          <div style={{ height: '100%', width: `${spentPercent}%`, background: spentPercent > 80 ? '#ef4444' : spentPercent > 60 ? '#f59e0b' : '#22c55e', borderRadius: '6px', transition: 'width 0.3s ease' }} />
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
          <span style={{ fontSize: '12px', opacity: 0.7 }}>0%</span>
          <span style={{ fontSize: '14px', fontWeight: '600' }}>{spentPercent.toFixed(0)}%</span>
          <span style={{ fontSize: '12px', opacity: 0.7 }}>100%</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={24} color="#16a34a" />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Total Revenue</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#16a34a' }}>{totalRevenue.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingDown size={24} color="#dc2626" />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Total Expenses</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#dc2626' }}>{totalSpent.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PieChart size={24} color="#1e3a5f" />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Net Balance</div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: totalRevenue - totalSpent >= 0 ? '#16a34a' : '#dc2626' }}>
                {(totalRevenue - totalSpent).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={24} color="#d97706" />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Transactions</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>{transactions.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowExpenseForm(true)} style={styles.expenseButton}>
            <Plus size={18} /> NEW EXPENSE
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => handleSaveTransaction('expense')} style={{ ...styles.expenseButton, background: '#fca5a5' }}>
            <Save size={18} /> Save
          </motion.button>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => setShowRevenueForm(true)} style={styles.revenueButton}>
            <Plus size={18} /> NEW REVENUE
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => handleSaveTransaction('revenue')} style={{ ...styles.revenueButton, background: '#86efac' }}>
            <Save size={18} /> Save
          </motion.button>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => handlePrintDashboard('expenses')} style={{ ...styles.secondaryButton, background: '#fee2e2', color: '#dc2626' }}>
            <Printer size={18} /> PRINT EXPENSES
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => handlePrintDashboard('revenue')} style={{ ...styles.revenueButton, background: '#dcfce7', color: '#16a34a' }}>
            <Printer size={18} /> PRINT REVENUE
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => handlePrintDashboard('dashboard')} style={{ ...styles.secondaryButton, background: '#f1f5f9' }}>
            <Printer size={18} /> PRINT REPORT
          </motion.button>
        </div>
      </div>

      {/* Forms */}
      {showExpenseForm && (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: '#dc2626' }}>NEW EXPENSE</h3>
            <button onClick={() => setShowExpenseForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <select value={newTransaction.category} onChange={e => setNewTransaction({ ...newTransaction, category: e.target.value })} style={styles.select}>
              <option value="">Category</option>
              <option value="Inputs">Inputs</option>
              <option value="Labor">Labor</option>
              <option value="Transport">Transport</option>
              <option value="Equipment">Equipment</option>
            </select>
            <input type="date" value={newTransaction.date} onChange={e => setNewTransaction({ ...newTransaction, date: e.target.value })} style={styles.input} />
            <input type="text" placeholder="Description" value={newTransaction.name} onChange={e => setNewTransaction({ ...newTransaction, name: e.target.value })} style={{ ...styles.input, gridColumn: '1 / -1' }} />
            <input type="number" placeholder="Amount" value={newTransaction.amount} onChange={e => setNewTransaction({ ...newTransaction, amount: e.target.value })} style={{ ...styles.input, gridColumn: '1 / -1' }} />
            <button onClick={() => handleSaveTransaction('expense')} style={{ ...styles.primaryButton, gridColumn: '1 / -1' }}>
              <Save size={16} /> Save
            </button>
          </div>
        </div>
      )}

      {showRevenueForm && (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, color: '#16a34a' }}>NEW REVENUE</h3>
            <button onClick={() => setShowRevenueForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <select value={newTransaction.category} onChange={e => setNewTransaction({ ...newTransaction, category: e.target.value })} style={styles.select}>
              <option value="">Category</option>
              <option value="Crop Sale">Crop Sale</option>
              <option value="Subsidy">Subsidy</option>
              <option value="Other">Other</option>
            </select>
            <input type="date" value={newTransaction.date} onChange={e => setNewTransaction({ ...newTransaction, date: e.target.value })} style={styles.input} />
            <input type="text" placeholder="Description" value={newTransaction.name} onChange={e => setNewTransaction({ ...newTransaction, name: e.target.value })} style={{ ...styles.input, gridColumn: '1 / -1' }} />
            <input type="number" placeholder="Amount" value={newTransaction.amount} onChange={e => setNewTransaction({ ...newTransaction, amount: e.target.value })} style={{ ...styles.input, gridColumn: '1 / -1' }} />
            <button onClick={() => handleSaveTransaction('revenue')} style={{ ...styles.revenueButton, gridColumn: '1 / -1', width: '100%' }}>
              <Save size={16} /> Save
            </button>
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>Transaction History</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            {(['all', 'expense', 'revenue'] as const).map(f => (
              <button key={f} onClick={() => setTransactionFilter(f)} style={{
                padding: '6px 12px', border: 'none', background: transactionFilter === f ? '#1e3a5f' : '#f1f5f9',
                color: transactionFilter === f ? 'white' : '#64748b', borderRadius: '6px', fontSize: '12px', cursor: 'pointer',
              }}>
                {f === 'all' ? 'All' : f === 'expense' ? 'Expenses' : 'Revenue'}
              </button>
            ))}
          </div>
        </div>
        
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Description</th>
              <th style={{ ...styles.th, textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map(tx => (
              <tr key={tx.id}>
                <td style={styles.td}>{tx.date}</td>
                <td style={styles.td}>
                  <span style={getBadgeStyle(tx.type === 'revenue' ? '#dcfce7' : '#fee2e2', tx.type === 'revenue' ? '#16a34a' : '#dc2626')}>
                    {tx.type.toUpperCase()}
                  </span>
                </td>
                <td style={styles.td}>{tx.category}</td>
                <td style={styles.td}>{tx.name}</td>
                <td style={{ ...styles.td, textAlign: 'right', fontWeight: '600', color: tx.type === 'revenue' ? '#16a34a' : '#dc2626' }}>
                  {tx.type === 'revenue' ? '+' : '-'}{tx.amount.toLocaleString()} ETB
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // =========================================================================
  // RENDER: SEARCH VIEW
  // =========================================================================
  const renderSearchView = () => (
    <div>
      {/* Plot Management Stats Bar */}
      <div style={{ ...styles.glassCard, marginBottom: '20px', padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Grid size={20} />
            <Map size={20} />
            <Layers size={20} />
          </div>
          <div style={{ display: 'flex', gap: '32px', flex: 1 }}>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>TOTAL PLOTS</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>{SAMPLE_PLOTS.length}</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>TOTAL AREA</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>{SAMPLE_PLOTS.reduce((s, p) => s + p.area, 0).toFixed(1)} Ha</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>ACTIVE</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>{SAMPLE_PLOTS.filter(p => p.status === 'active').length}</div>
            </div>
            <div>
              <div style={{ fontSize: '12px', opacity: 0.7 }}>HEALTH</div>
              <div style={{ fontSize: '20px', fontWeight: '700' }}>74%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div style={styles.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <Search size={20} color="#64748b" />
          <input
            type="text"
            placeholder="Search by farmer name, plot ID, or crop..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ ...styles.input, border: 'none', padding: '0', fontSize: '16px' }}
          />
        </div>

        {/* Toggle View Mode */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
          <button onClick={() => setActiveOperationTab('search')} style={{ ...getTabButtonStyle(activeOperationTab === 'search'), flex: 0 }}>
            <Users size={14} /> Individual
          </button>
          <button onClick={() => setActiveOperationTab('calculator')} style={{ ...getTabButtonStyle(activeOperationTab === 'calculator'), flex: 0 }}>
            <Calculator size={14} /> Calculator
          </button>
        </div>
      </div>

      {/* Price Configuration */}
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, color: '#1e3a5f' }}>Price Configuration by Farmer</h3>
          <button onClick={() => setEditingPrices(!editingPrices)} style={{ ...styles.secondaryButton, padding: '8px 12px', fontSize: '12px' }}>
            <Edit3 size={14} /> {editingPrices ? 'Done' : 'Edit Prices'}
          </button>
        </div>
        
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ ...styles.th, textAlign: 'left' }}>Crop</th>
              <th style={{ ...styles.th, textAlign: 'right' }}>Default Price</th>
              {SAMPLE_FARMERS.map(f => (
                <th key={f.id} style={{ ...styles.th, textAlign: 'right' }}>{f.name.split(' ')[0]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {priceConfigs.map(config => (
              <tr key={config.crop}>
                <td style={{ ...styles.td, fontWeight: '600' }}>{config.crop}</td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{config.defaultPrice.toLocaleString()} ETB</td>
                {SAMPLE_FARMERS.map(f => (
                  <td key={f.id} style={{ ...styles.td, textAlign: 'right' }}>
                    {editingPrices ? (
                      <input
                        type="number"
                        value={getPrice(f.id, config.crop)}
                        onChange={e => updateFarmerPrice(f.id, config.crop, parseFloat(e.target.value) || 0)}
                        style={{ width: '80px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '500' }}>{getPrice(f.id, config.crop).toLocaleString()}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Farmers Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '16px' }}>
        {filteredFarmers.map(farmer => {
          const profit = calculateProfitability(farmer);
          const statusColors = getStatusColor(profit.status);
          const isSelected = selectedFarmerId === farmer.id;
          
          return (
            <motion.div
              key={farmer.id}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelectedFarmerId(isSelected ? null : farmer.id)}
              style={{ ...styles.card, cursor: 'pointer', border: isSelected ? '2px solid #1e3a5f' : '2px solid transparent' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>👤</div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '16px' }}>{farmer.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{farmer.fydId} | {farmer.region}</div>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <span style={getBadgeStyle(statusColors.bg, statusColors.text)}>
                    {profit.status === 'profitable' ? '🟢' : profit.status === 'at-risk' ? '🟡' : '🔴'} {Math.round(profit.roi * 100)}%
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                {farmer.plots.map(plot => (
                  <div key={plot.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: '6px', marginBottom: '4px' }}>
                    <div>
                      <div style={{ fontWeight: '500' }}>{plot.name}</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{plot.crop} | {plot.variety}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: '600' }}>{plot.area} ha</div>
                      <div style={{ fontSize: '11px', color: plot.status === 'active' ? '#16a34a' : '#64748b' }}>{plot.status}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Net Margin</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: statusColors.text }}>{profit.netMargin.toLocaleString()}</div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>ETB</div>
                </div>
                <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Break Even</div>
                  <div style={{ fontSize: '18px', fontWeight: '700' }}>{profit.breakEvenYield.toFixed(1)}</div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>t/ha</div>
                </div>
              </div>

              {isSelected && (
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ ...styles.primaryButton, flex: 1, padding: '10px', fontSize: '12px' }}><BarChart3 size={14} /> Analysis</button>
                    <button style={{ ...styles.secondaryButton, flex: 1, padding: '10px', fontSize: '12px' }}><Calculator size={14} /> Simulate</button>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  // =========================================================================
  // RENDER: CALCULATOR VIEW
  // =========================================================================
  const renderCalculatorView = () => {
    const allProfitability = SAMPLE_FARMERS.map(f => ({ farmer: f, data: calculateProfitability(f) }));
    const avgROI = allProfitability.reduce((sum, p) => sum + p.data.roi, 0) / allProfitability.length;
    const totalArea = SAMPLE_FARMERS.reduce((sum, f) => sum + f.plots.reduce((s, p) => s + p.area, 0), 0);
    const totalMargin = allProfitability.reduce((sum, p) => sum + p.data.netMargin, 0);

    // Get current config based on selection
    const getDisplayConfig = () => {
      if (selectedFarmerCostConfig === 'all') return calcInputs;
      return farmerCostConfigs[selectedFarmerCostConfig] || calcInputs;
    };
    
    const displayConfig = getDisplayConfig();
    const displayFixedTotal = Object.values(displayConfig.fixedCosts).reduce((a, b) => a + b, 0);
    const displayVariableTotal = Object.values(displayConfig.variableCosts).reduce((a, b) => a + b, 0);
    const displayTotal = displayFixedTotal + displayVariableTotal;

    // Update cost handler
    const handleCostChange = (type: 'fixedCosts' | 'variableCosts', key: string, value: number) => {
      if (selectedFarmerCostConfig === 'all') {
        setCalcInputs({ ...calcInputs, [type]: { ...calcInputs[type], [key]: value } });
      } else {
        setFarmerCostConfigs({
          ...farmerCostConfigs,
          [selectedFarmerCostConfig]: {
            ...(farmerCostConfigs[selectedFarmerCostConfig] || calcInputs),
            [type]: { ...(farmerCostConfigs[selectedFarmerCostConfig]?.[type] || calcInputs[type]), [key]: value }
          }
        });
      }
    };

    // Calculate totals for all farmers
    const allTotalFixed = Object.values(calcInputs.fixedCosts).reduce((a, b) => a + b, 0);
    const allTotalVariable = Object.values(calcInputs.variableCosts).reduce((a, b) => a + b, 0);
    const allTotal = allTotalFixed + allTotalVariable;

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' }}>
          <div style={styles.glassCard}><div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>Total Farmers</div><div style={{ fontSize: '32px', fontWeight: '700' }}>{SAMPLE_FARMERS.length}</div></div>
          <div style={styles.glassCard}><div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>Total Plots</div><div style={{ fontSize: '32px', fontWeight: '700' }}>{SAMPLE_PLOTS.length}</div></div>
          <div style={styles.glassCard}><div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>Total Area</div><div style={{ fontSize: '32px', fontWeight: '700' }}>{totalArea.toFixed(1)} ha</div></div>
          <div style={styles.glassCard}><div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px' }}>Average ROI</div><div style={{ fontSize: '32px', fontWeight: '700', color: avgROI > 0.2 ? '#86efac' : '#fca5a5' }}>{Math.round(avgROI * 100)}%</div></div>
        </div>

        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Cost Configuration (ETB/ha)</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <label style={{ fontSize: '13px', color: '#64748b' }}>Select Farmer:</label>
              <select 
                value={selectedFarmerCostConfig} 
                onChange={e => setSelectedFarmerCostConfig(e.target.value as string | 'all')}
                style={{ ...styles.select, width: '200px' }}
              >
                <option value="all">🌾 All Farmers (Total)</option>
                {SAMPLE_FARMERS.map(f => (
                  <option key={f.id} value={f.id}>👤 {f.name}</option>
                ))}
              </select>
            </div>
          </div>
          
          {selectedFarmerCostConfig !== 'all' && (
            <div style={{ padding: '12px', background: '#fef3c7', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: '#92400e' }}>
              ⚠️ Editing costs for individual farmer: <strong>{SAMPLE_FARMERS.find(f => f.id === selectedFarmerCostConfig)?.name}</strong>. Select "All Farmers (Total)" to edit global costs.
            </div>
          )}

          {selectedFarmerCostConfig === 'all' && (
            <div style={{ padding: '12px', background: '#dcfce7', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: '#166534' }}>
              📊 Viewing combined costs for all farmers. Total area: <strong>{totalArea.toFixed(1)} ha</strong>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div>
              <h4 style={{ margin: '0 0 12px', color: '#64748b', fontSize: '14px' }}>Fixed Costs</h4>
              {Object.entries(displayConfig.fixedCosts).map(([key, value]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ textTransform: 'capitalize', fontSize: '13px' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <input type="number" value={value} onChange={e => handleCostChange('fixedCosts', key, parseFloat(e.target.value) || 0)} style={{ width: '100px', textAlign: 'right', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 8px', fontSize: '13px' }} />
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: '700', fontSize: '14px' }}>
                <span>Total Fixed</span>
                <span>{displayFixedTotal.toLocaleString()} ETB/ha</span>
              </div>
            </div>
            <div>
              <h4 style={{ margin: '0 0 12px', color: '#64748b', fontSize: '14px' }}>Variable Costs</h4>
              {Object.entries(displayConfig.variableCosts).map(([key, value]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ textTransform: 'capitalize', fontSize: '13px' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <input type="number" value={value} onChange={e => handleCostChange('variableCosts', key, parseFloat(e.target.value) || 0)} style={{ width: '100px', textAlign: 'right', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 8px', fontSize: '13px' }} />
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: '700', fontSize: '14px' }}>
                <span>Total Variable</span>
                <span>{displayVariableTotal.toLocaleString()} ETB/ha</span>
              </div>
            </div>
          </div>
          
          {/* Total Summary */}
          <div style={{ marginTop: '16px', padding: '16px', background: '#1e3a5f', borderRadius: '8px', color: 'white', display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '16px' }}>
            <span>{selectedFarmerCostConfig === 'all' ? 'TOTAL COSTS (ALL)' : 'SELECTED FARMER COST'}</span>
            <span>{displayTotal.toLocaleString()} ETB/ha</span>
          </div>

          {/* Show total when All is selected */}
          {selectedFarmerCostConfig === 'all' && (
            <div style={{ marginTop: '12px', padding: '12px', background: '#dcfce7', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#166534' }}>
              <span>📊 Total for all farmers:</span>
              <span style={{ fontWeight: '700' }}>{(allTotal * totalArea).toLocaleString()} ETB</span>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={{ margin: '0 0 16px' }}>Profitability Analysis by Farmer</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{ ...styles.th, textAlign: 'left' }}>Farmer</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Plots</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Area</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Revenue</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Costs</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Net Margin</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>ROI</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {allProfitability.map(({ farmer, data }) => {
                const costs = totalCostsPerHa * farmer.plots.reduce((s, p) => s + p.area, 0);
                const statusColors = getStatusColor(data.status);
                return (
                  <tr key={farmer.id}>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{farmer.name}</td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>{farmer.plots.length}</td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>{farmer.plots.reduce((s, p) => s + p.area, 0).toFixed(1)} ha</td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>{data.grossMargin.toLocaleString()}</td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>{costs.toLocaleString()}</td>
                    <td style={{ ...styles.td, textAlign: 'right', fontWeight: '600', color: data.netMargin >= 0 ? '#16a34a' : '#dc2626' }}>{data.netMargin.toLocaleString()}</td>
                    <td style={{ ...styles.td, textAlign: 'right', fontWeight: '600', color: statusColors.text }}>{Math.round(data.roi * 100)}%</td>
                    <td style={{ ...styles.td, textAlign: 'center' }}><span style={getBadgeStyle(statusColors.bg, statusColors.text)}>{data.status === 'profitable' ? '🟢' : data.status === 'at-risk' ? '🟡' : '🔴'}</span></td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f1f5f9', fontWeight: '700' }}>
                <td style={{ ...styles.td, padding: '12px' }}>TOTAL</td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{SAMPLE_PLOTS.length}</td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{totalArea.toFixed(1)} ha</td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{allProfitability.reduce((s, p) => s + p.data.grossMargin, 0).toLocaleString()}</td>
                <td style={{ ...styles.td, textAlign: 'right' }}>{(totalCostsPerHa * totalArea).toLocaleString()}</td>
                <td style={{ ...styles.td, textAlign: 'right', color: totalMargin >= 0 ? '#16a34a' : '#dc2626' }}>{totalMargin.toLocaleString()}</td>
                <td style={{ ...styles.td, textAlign: 'right', color: avgROI >= 0.2 ? '#16a34a' : '#dc2626' }}>{Math.round(avgROI * 100)}%</td>
                <td style={{ ...styles.td, textAlign: 'center' }}>-</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleSaveConfiguration} style={{ ...styles.primaryButton, flex: 1 }}>
            <Save size={16} /> Save Configuration to Library
          </button>
          <button onClick={() => { setCalcInputs({ fixedCosts: { landRent: 5000, insurance: 1000, depreciation: 4000, taxes: 2000 }, variableCosts: { seeds: 15000, fertilizer: 18000, pesticide: 8000, irrigation: 5000, labor: 25000, transport: 3000, packaging: 2000 } }); setFarmerCostConfigs({}); }} style={{ ...styles.secondaryButton, flex: 1 }}>
            <RefreshCw size={16} /> Reset to Defaults
          </button>
        </div>

        {/* Save Confirmation */}
        {showSaveConfirmation && (
          <div style={{ marginTop: '12px', padding: '12px', background: '#dcfce7', borderRadius: '8px', color: '#166534', textAlign: 'center', fontWeight: '500' }}>
            ✅ Configuration saved to Library! View in Resources - Configurations folder.
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // RENDER: INVENTORY VIEW
  // =========================================================================
  const renderInventoryView = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={styles.tabContainer}>
          {(['harvests', 'inputs', 'equipment'] as InventoryTab[]).map(tab => (
            <button key={tab} onClick={() => setActiveInventoryTab(tab)} style={getTabButtonStyle(activeInventoryTab === tab)}>
              {tab === 'harvests' ? 'Harvests' : tab === 'inputs' ? 'Inputs' : 'Equipment'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowFarmerTable(!showFarmerTable)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #166534', fontSize: '13px', background: showFarmerTable ? '#166534' : 'white', color: showFarmerTable ? 'white' : '#166534', cursor: 'pointer' }}
          >
            👥 Farmers ({farmers.length})
          </button>
          {activeInventoryTab === 'harvests' && (
            <select 
              value={inventoryFarmerFilter} 
              onChange={e => setInventoryFarmerFilter(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px', background: 'white' }}
            >
              <option value="all">All Plots</option>
              {[...new Set(inventoryItems.map(i => i.farmerName))].map(farmer => (
                <option key={farmer} value={farmer}>{farmer}</option>
              ))}
            </select>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => setEditingInventory(!editingInventory)} 
            style={{ ...styles.secondaryButton, padding: '8px 16px', fontSize: '12px', background: editingInventory ? '#dcfce7' : '#f1f5f9' }}
          >
            <Edit3 size={14} /> {editingInventory ? 'Done Editing' : 'Edit Inventory'}
          </button>
        </div>
      </div>

      {activeInventoryTab === 'harvests' && (
        <div style={styles.card}>
          {/* Quick add button - always visible */}
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Harvest Inventory</h3>
            <button 
              onClick={() => setEditingInventory(true)}
              style={{ ...styles.primaryButton, padding: '10px 16px', fontSize: '12px' }}
            >
              <Plus size={16} /> Add New Item
            </button>
          </div>
          
          {/* Add new row form */}
          {editingInventory && (
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#1e3a5f' }}>Add New Inventory Item</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Farmer Name" 
                  value={newInventoryRow.farmerName || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, farmerName: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="text" 
                  placeholder="Product" 
                  value={newInventoryRow.product || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, product: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="number" 
                  placeholder="Bags" 
                  value={newInventoryRow.bags || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, bags: parseInt(e.target.value) || 0 })}
                  style={styles.input}
                />
                <input 
                  type="number" 
                  placeholder="Weight (kg)" 
                  value={newInventoryRow.totalWeight || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, totalWeight: parseFloat(e.target.value) || 0 })}
                  style={styles.input}
                />
                <select 
                  value={newInventoryRow.quality || 'Standard'}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, quality: e.target.value })}
                  style={styles.select}
                >
                  <option value="Standard">Standard</option>
                  <option value="Grade 1">Grade 1</option>
                  <option value="Grade 2">Grade 2</option>
                  <option value="Premium">Premium</option>
                </select>
                <input 
                  type="text" 
                  placeholder="Location" 
                  value={newInventoryRow.location || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, location: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="date" 
                  value={newInventoryRow.date || ''}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, date: e.target.value })}
                  style={styles.input}
                />
                <select 
                  value={newInventoryRow.status || 'stock'}
                  onChange={e => setNewInventoryRow({ ...newInventoryRow, status: e.target.value as 'stock' | 'sold' })}
                  style={styles.select}
                >
                  <option value="stock">In Stock</option>
                  <option value="sold">Sold</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button 
                  onClick={handleAddInventoryRow}
                  style={{ ...styles.primaryButton, padding: '10px 20px', fontSize: '13px' }}
                >
                  <Plus size={16} /> Add Item
                </button>
                <button 
                  onClick={() => setNewInventoryRow({})}
                  style={{ ...styles.secondaryButton, padding: '10px 20px', fontSize: '13px' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Farmer</th>
                <th style={styles.th}>Product</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Bags</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Weight (kg)</th>
                <th style={styles.th}>Quality</th>
                <th style={styles.th}>Location</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Status</th>
                {editingInventory && <th style={styles.th}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {inventoryItems.filter(item => inventoryFarmerFilter === 'all' || item.farmerName === inventoryFarmerFilter).map(item => (
                <tr key={item.id}>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={item.farmerName}
                        onChange={e => handleUpdateInventoryRow(item.id, 'farmerName', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '600' }}>{item.farmerName}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={item.product}
                        onChange={e => handleUpdateInventoryRow(item.id, 'product', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      item.product
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    {editingInventory ? (
                      <input 
                        type="number" 
                        value={item.bags}
                        onChange={e => handleUpdateInventoryRow(item.id, 'bags', parseInt(e.target.value) || 0)}
                        style={{ width: '60px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      item.bags
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    {editingInventory ? (
                      <input 
                        type="number" 
                        value={item.totalWeight}
                        onChange={e => handleUpdateInventoryRow(item.id, 'totalWeight', parseFloat(e.target.value) || 0)}
                        style={{ width: '80px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      item.totalWeight.toLocaleString()
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={item.quality}
                        onChange={e => handleUpdateInventoryRow(item.id, 'quality', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="Standard">Standard</option>
                        <option value="Grade 1">Grade 1</option>
                        <option value="Grade 2">Grade 2</option>
                        <option value="Premium">Premium</option>
                      </select>
                    ) : (
                      item.quality
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={item.location}
                        onChange={e => handleUpdateInventoryRow(item.id, 'location', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      item.location
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="date" 
                        value={item.date}
                        onChange={e => handleUpdateInventoryRow(item.id, 'date', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      item.date
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={item.status}
                        onChange={e => handleUpdateInventoryRow(item.id, 'status', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="stock">In Stock</option>
                        <option value="sold">Sold</option>
                      </select>
                    ) : (
                      <span style={getBadgeStyle(item.status === 'stock' ? '#dcfce7' : '#fee2e2', item.status === 'stock' ? '#16a34a' : '#dc2626')}>
                        {item.status === 'stock' ? 'In Stock' : 'Sold'}
                      </span>
                    )}
                  </td>
                  {editingInventory && (
                    <td style={styles.td}>
                      <button 
                        onClick={() => handleDeleteInventoryRow(item.id)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', color: '#dc2626' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeInventoryTab === 'inputs' && (
        <div style={styles.card}>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Input Inventory</h3>
            <button 
              onClick={() => setEditingInventory(true)}
              style={{ ...styles.primaryButton, padding: '10px 16px', fontSize: '12px' }}
            >
              <Plus size={16} /> Add New Input
            </button>
          </div>
          
          {editingInventory && (
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#1e3a5f' }}>Add New Input Item</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Item Name" 
                  value={newInputRow.item || ''}
                  onChange={e => setNewInputRow({ ...newInputRow, item: e.target.value })}
                  style={styles.input}
                />
                <select 
                  value={newInputRow.category || 'Fertilizer'}
                  onChange={e => setNewInputRow({ ...newInputRow, category: e.target.value })}
                  style={styles.select}
                >
                  <option value="Fertilizer">Fertilizer</option>
                  <option value="Seeds">Seeds</option>
                  <option value="Pesticide">Pesticide</option>
                  <option value="Herbicide">Herbicide</option>
                </select>
                <input 
                  type="number" 
                  placeholder="Quantity" 
                  value={newInputRow.qty || ''}
                  onChange={e => setNewInputRow({ ...newInputRow, qty: parseInt(e.target.value) || 0 })}
                  style={styles.input}
                />
                <input 
                  type="text" 
                  placeholder="Unit (e.g., 50kg)" 
                  value={newInputRow.unit || ''}
                  onChange={e => setNewInputRow({ ...newInputRow, unit: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="number" 
                  placeholder="Unit Price" 
                  value={newInputRow.price || ''}
                  onChange={e => setNewInputRow({ ...newInputRow, price: parseFloat(e.target.value) || 0 })}
                  style={styles.input}
                />
                <input 
                  type="text" 
                  placeholder="Supplier" 
                  value={newInputRow.supplier || ''}
                  onChange={e => setNewInputRow({ ...newInputRow, supplier: e.target.value })}
                  style={styles.input}
                />
                <select 
                  value={newInputRow.status || 'available'}
                  onChange={e => setNewInputRow({ ...newInputRow, status: e.target.value })}
                  style={styles.select}
                >
                  <option value="available">Available</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button onClick={handleAddInputRow} style={{ ...styles.primaryButton, padding: '10px 20px', fontSize: '13px' }}>
                  <Plus size={16} /> Add Input
                </button>
                <button onClick={() => setNewInputRow({})} style={{ ...styles.secondaryButton, padding: '10px 20px', fontSize: '13px' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Item</th>
                <th style={styles.th}>Category</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Quantity</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Unit Price</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Total Value</th>
                <th style={styles.th}>Supplier</th>
                <th style={styles.th}>Status</th>
                {editingInventory && <th style={styles.th}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {inputInventory.map(input => (
                <tr key={input.id}>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={input.item}
                        onChange={e => handleUpdateInputRow(input.id, 'item', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '600' }}>{input.item}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={input.category}
                        onChange={e => handleUpdateInputRow(input.id, 'category', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="Fertilizer">Fertilizer</option>
                        <option value="Seeds">Seeds</option>
                        <option value="Pesticide">Pesticide</option>
                        <option value="Herbicide">Herbicide</option>
                      </select>
                    ) : (
                      input.category
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    {editingInventory ? (
                      <input 
                        type="number" 
                        value={input.qty}
                        onChange={e => handleUpdateInputRow(input.id, 'qty', parseInt(e.target.value) || 0)}
                        style={{ width: '60px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      `${input.qty} ${input.unit}`
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    {editingInventory ? (
                      <input 
                        type="number" 
                        value={input.price}
                        onChange={e => handleUpdateInputRow(input.id, 'price', parseFloat(e.target.value) || 0)}
                        style={{ width: '80px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      `${input.price.toLocaleString()} ETB`
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right', fontWeight: '600' }}>{(input.qty * input.price).toLocaleString()} ETB</td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={input.supplier}
                        onChange={e => handleUpdateInputRow(input.id, 'supplier', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      input.supplier
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={input.status}
                        onChange={e => handleUpdateInputRow(input.id, 'status', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="available">Available</option>
                        <option value="low">Low Stock</option>
                        <option value="out">Out of Stock</option>
                      </select>
                    ) : (
                      <span style={getBadgeStyle(input.status === 'available' ? '#dcfce7' : '#fef3c7', input.status === 'available' ? '#16a34a' : '#d97706')}>
                        {input.status === 'available' ? 'Available' : 'Low Stock'}
                      </span>
                    )}
                  </td>
                  {editingInventory && (
                    <td style={styles.td}>
                      <button 
                        onClick={() => handleDeleteInputRow(input.id)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', color: '#dc2626' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeInventoryTab === 'equipment' && (
        <div style={styles.card}>
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Equipment Inventory</h3>
            <button 
              onClick={() => setEditingInventory(true)}
              style={{ ...styles.primaryButton, padding: '10px 16px', fontSize: '12px' }}
            >
              <Plus size={16} /> Add Equipment
            </button>
          </div>
          
          {editingInventory && (
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#1e3a5f' }}>Add New Equipment</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Equipment Name" 
                  value={newEquipmentRow.equip || ''}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, equip: e.target.value })}
                  style={styles.input}
                />
                <select 
                  value={newEquipmentRow.type || 'Machinery'}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, type: e.target.value })}
                  style={styles.select}
                >
                  <option value="Machinery">Machinery</option>
                  <option value="Irrigation">Irrigation</option>
                  <option value="Hand Tool">Hand Tool</option>
                  <option value="Storage">Storage</option>
                </select>
                <input 
                  type="number" 
                  placeholder="Quantity" 
                  value={newEquipmentRow.qty || ''}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, qty: parseInt(e.target.value) || 0 })}
                  style={styles.input}
                />
                <select 
                  value={newEquipmentRow.condition || 'Good'}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, condition: e.target.value })}
                  style={styles.select}
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
                <input 
                  type="text" 
                  placeholder="Location" 
                  value={newEquipmentRow.location || ''}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, location: e.target.value })}
                  style={styles.input}
                />
                <input 
                  type="date" 
                  value={newEquipmentRow.lastMaint || ''}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, lastMaint: e.target.value })}
                  style={styles.input}
                />
                <select 
                  value={newEquipmentRow.status || 'operational'}
                  onChange={e => setNewEquipmentRow({ ...newEquipmentRow, status: e.target.value })}
                  style={styles.select}
                >
                  <option value="operational">Operational</option>
                  <option value="available">Available</option>
                  <option value="maintenance">In Maintenance</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button onClick={handleAddEquipmentRow} style={{ ...styles.primaryButton, padding: '10px 20px', fontSize: '13px' }}>
                  <Plus size={16} /> Add Equipment
                </button>
                <button onClick={() => setNewEquipmentRow({})} style={{ ...styles.secondaryButton, padding: '10px 20px', fontSize: '13px' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Equipment</th>
                <th style={styles.th}>Type</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>Quantity</th>
                <th style={styles.th}>Condition</th>
                <th style={styles.th}>Location</th>
                <th style={styles.th}>Last Maintenance</th>
                <th style={styles.th}>Status</th>
                {editingInventory && <th style={styles.th}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {equipmentInventory.map(eq => (
                <tr key={eq.id}>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={eq.equip}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'equip', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      <span style={{ fontWeight: '600' }}>{eq.equip}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={eq.type}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'type', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="Machinery">Machinery</option>
                        <option value="Irrigation">Irrigation</option>
                        <option value="Hand Tool">Hand Tool</option>
                        <option value="Storage">Storage</option>
                      </select>
                    ) : (
                      eq.type
                    )}
                  </td>
                  <td style={{ ...styles.td, textAlign: 'right' }}>
                    {editingInventory ? (
                      <input 
                        type="number" 
                        value={eq.qty}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'qty', parseInt(e.target.value) || 0)}
                        style={{ width: '60px', textAlign: 'right', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      eq.qty
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={eq.condition}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'condition', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                        <option value="Poor">Poor</option>
                      </select>
                    ) : (
                      eq.condition
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="text" 
                        value={eq.location}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'location', e.target.value)}
                        style={{ width: '100%', padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      eq.location
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <input 
                        type="date" 
                        value={eq.lastMaint}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'lastMaint', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      />
                    ) : (
                      eq.lastMaint
                    )}
                  </td>
                  <td style={styles.td}>
                    {editingInventory ? (
                      <select 
                        value={eq.status}
                        onChange={e => handleUpdateEquipmentRow(eq.id, 'status', e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                      >
                        <option value="operational">Operational</option>
                        <option value="available">Available</option>
                        <option value="maintenance">In Maintenance</option>
                      </select>
                    ) : (
                      <span style={getBadgeStyle(eq.status === 'operational' ? '#dcfce7' : '#e0f2fe', eq.status === 'operational' ? '#16a34a' : '#1e3a5f')}>
                        {eq.status === 'operational' ? 'Operational' : 'Available'}
                      </span>
                    )}
                  </td>
                  {editingInventory && (
                    <td style={styles.td}>
                      <button 
                        onClick={() => handleDeleteEquipmentRow(eq.id)}
                        style={{ background: '#fee2e2', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', color: '#dc2626' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // =========================================================================
  // MAIN RENDER
  // =========================================================================

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>FINANCE & OPERATIONS</h1>
          <p style={styles.subtitle}>Profitability Analysis Tool</p>
          <p style={{ margin: '8px 0 0', fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>
            Green status (🟢) indicates profitability above 20% ROI • Yellow (🟡) means 0-20% ROI • Red (🔴) indicates loss
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div style={styles.navContainer}>
        {[
          { id: 'dashboard', icon: PieChart, label: 'Dashboard' },
          { id: 'operations', icon: Calculator, label: 'Profitability' },
          { id: 'inventory', icon: Package, label: 'Inventory' },
        ].map(item => (
          <button key={item.id} onClick={() => setActiveSection(item.id as FinanceSection)} style={getNavButtonStyle(activeSection === item.id)}>
            <item.icon size={18} />{item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, paddingBottom: '40px' }}>
        {activeSection === 'dashboard' && renderDashboard()}
        {activeSection === 'operations' && (
          <div>
            {/* Farmer Filter for Operations */}
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '0 20px' }}>
              <button
                onClick={() => setShowFarmerTable(!showFarmerTable)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #166534', fontSize: '14px', background: showFarmerTable ? '#166534' : 'white', color: showFarmerTable ? 'white' : '#166534', cursor: 'pointer' }}
              >
                👥 All Farmers ({farmers.length})
              </button>
              <select 
                value={selectedFarmerId || 'all'} 
                onChange={e => setSelectedFarmerId(e.target.value === 'all' ? null : e.target.value)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '14px', background: 'white', minWidth: '200px' }}
              >
                <option value="all">All Plots</option>
                {[...new Set(inventoryItems.map(i => i.farmerName))].map(farmer => (
                  <option key={farmer} value={farmer}>{farmer}</option>
                ))}
              </select>
            </div>
            {activeOperationTab === 'search' && renderSearchView()}
            {activeOperationTab === 'calculator' && renderCalculatorView()}
          </div>
        )}
        {activeSection === 'inventory' && renderInventoryView()}
      </div>
    </div>
  );
}
