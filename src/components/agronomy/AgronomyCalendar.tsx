import React, { useState, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Filter, Download, Printer, Search, Leaf, Droplets, Bug, TestTube, Scissors, Tractor, MapPin } from 'lucide-react';

// Activity categories with colors
const ACTIVITY_CATEGORIES = {
  planting: { label: 'Planting', color: '#22c55e', icon: Leaf },
  harvesting: { label: 'Harvesting', color: '#f59e0b', icon: Tractor },
  irrigation: { label: 'Irrigation', color: '#3b82f6', icon: Droplets },
  fertilization: { label: 'Fertilization', color: '#8b5cf6', icon: TestTube },
  pest_control: { label: 'Pest Control', color: '#ef4444', icon: Bug },
  soil_testing: { label: 'Soil Testing', color: '#6b7280', icon: TestTube },
  pruning: { label: 'Pruning', color: '#ec4899', icon: Scissors },
  maintenance: { label: 'Maintenance', color: '#14b8a6', icon: Tractor },
};

// Months of the year
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Farmer data with activities
interface Farmer {
  id: string;
  name: string;
  faydaId: string;
  phone: string;
  plots: number;
  totalHa: number;
  region: string;
  crop: string;
  activities: Activity[];
}

interface Activity {
  id: string;
  category: keyof typeof ACTIVITY_CATEGORIES;
  startMonth: number;
  duration: number; // in months
  notes?: string;
}

// The three specific farmers with their activities
const FARMERS: Farmer[] = [
  {
    id: 'FARM-001',
    name: 'Abebe Bekele',
    faydaId: 'ETH-8829-1029-XX',
    phone: '+251 91 123 4567',
    plots: 1,
    totalHa: 2.5,
    region: 'Oromia',
    crop: 'Corn (BH-540)',
    activities: [
      { id: 'A1', category: 'soil_testing', startMonth: 0, duration: 1, notes: 'Initial soil analysis' },
      { id: 'A2', category: 'fertilization', startMonth: 1, duration: 1, notes: 'Base fertilizer application' },
      { id: 'A3', category: 'planting', startMonth: 2, duration: 1, notes: 'Sowing BH-540 seeds' },
      { id: 'A4', category: 'irrigation', startMonth: 2, duration: 4, notes: 'Regular irrigation schedule' },
      { id: 'A5', category: 'fertilization', startMonth: 4, duration: 1, notes: 'Top dressing NPK' },
      { id: 'A6', category: 'pest_control', startMonth: 4, duration: 2, notes: 'Pest monitoring and control' },
      { id: 'A7', category: 'harvesting', startMonth: 7, duration: 1, notes: 'Expected harvest' },
    ]
  },
  {
    id: 'FARM-002',
    name: 'Tigist Alemu',
    faydaId: 'ETH-1102-3948-AB',
    phone: '+251 92 234 5678',
    plots: 1,
    totalHa: 5.0,
    region: 'Amhara',
    crop: 'Wheat (Durum)',
    activities: [
      { id: 'B1', category: 'soil_testing', startMonth: 9, duration: 1, notes: 'Pre-season soil analysis' },
      { id: 'B2', category: 'fertilization', startMonth: 10, duration: 1, notes: 'Organic fertilizer application' },
      { id: 'B3', category: 'planting', startMonth: 10, duration: 2, notes: 'Late season planting' },
      { id: 'B4', category: 'irrigation', startMonth: 10, duration: 3, notes: ' supplemental irrigation' },
      { id: 'B5', category: 'fertilization', startMonth: 0, duration: 1, notes: 'Top dressing urea' },
      { id: 'B6', category: 'pest_control', startMonth: 1, duration: 2, notes: 'Rust disease prevention' },
      { id: 'B7', category: 'harvesting', startMonth: 3, duration: 1, notes: 'Harvest season' },
    ]
  },
  {
    id: 'FARM-003',
    name: 'Dawit Yohannes',
    faydaId: 'ETH-3321-9988-CC',
    phone: '+251 93 456 7890',
    plots: 1,
    totalHa: 3.5,
    region: 'SNNPR',
    crop: 'Coffee (Arabica)',
    activities: [
      { id: 'C1', category: 'maintenance', startMonth: 0, duration: 2, notes: 'Shade management' },
      { id: 'C2', category: 'pruning', startMonth: 2, duration: 1, notes: 'Selective pruning' },
      { id: 'C3', category: 'soil_testing', startMonth: 3, duration: 1, notes: 'Annual soil analysis' },
      { id: 'C4', category: 'fertilization', startMonth: 4, duration: 1, notes: 'Organic compost application' },
      { id: 'C5', category: 'pest_control', startMonth: 5, duration: 2, notes: 'Coffee berry borer control' },
      { id: 'C6', category: 'irrigation', startMonth: 8, duration: 2, notes: 'Dry season irrigation' },
      { id: 'C7', category: 'harvesting', startMonth: 10, duration: 3, notes: 'Coffee cherry picking' },
    ]
  },
  // Add some sample farmers for "All Plots" view
  {
    id: 'FARM-004',
    name: 'Muluneh Tadesse',
    faydaId: 'ETH-5544-2211-EE',
    phone: '+251 94 567 8901',
    plots: 2,
    totalHa: 8.0,
    region: 'Oromia',
    crop: 'Teff (Magna)',
    activities: [
      { id: 'D1', category: 'soil_testing', startMonth: 4, duration: 1 },
      { id: 'D2', category: 'planting', startMonth: 5, duration: 1 },
      { id: 'D3', category: 'irrigation', startMonth: 5, duration: 2 },
      { id: 'D4', category: 'harvesting', startMonth: 9, duration: 1 },
    ]
  },
  {
    id: 'FARM-005',
    name: 'Aberash Mekonnen',
    faydaId: 'ETH-7788-3322-FF',
    phone: '+251 95 678 9012',
    plots: 1,
    totalHa: 4.5,
    region: 'Tigray',
    crop: 'Barley',
    activities: [
      { id: 'E1', category: 'soil_testing', startMonth: 8, duration: 1 },
      { id: 'E2', category: 'planting', startMonth: 9, duration: 1 },
      { id: 'E3', category: 'fertilization', startMonth: 10, duration: 1 },
      { id: 'E4', category: 'harvesting', startMonth: 1, duration: 1 },
    ]
  }
];

interface AgronomyCalendarProps {
  plots?: any[];
}

const AgronomyCalendar: React.FC<AgronomyCalendarProps> = ({ plots = [] }) => {
  const [currentYear, setCurrentYear] = useState(2024);
  const [viewMode, setViewMode] = useState<'all' | 'farmer'>('all');
  const [selectedFarmer, setSelectedFarmer] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showActivityModal, setShowActivityModal] = useState(false);

  // Get farmers to display
  const displayFarmers = useMemo(() => {
    if (viewMode === 'farmer' && selectedFarmer) {
      return FARMERS.filter(f => f.id === selectedFarmer);
    }
    return FARMERS;
  }, [viewMode, selectedFarmer]);

  // Filter activities by category
  const filterActivities = (activities: Activity[]) => {
    if (filterCategory === 'all') return activities;
    return activities.filter(a => a.category === filterCategory);
  };

  // Generate calendar grid
  const renderCalendar = () => {
    const cellWidth = 100 / 12;
    
    return (
      <div className="overflow-x-auto">
        {/* Header with months */}
        <div className="flex border-b border-gray-200">
          <div className="w-48 shrink-0 p-3 bg-gray-50 font-semibold text-sm text-gray-600 border-r border-gray-200">
            Farmer / Activity
          </div>
          {MONTHS.map((month, index) => (
            <div 
              key={month} 
              className="shrink-0 p-2 text-center text-xs font-medium text-gray-500 border-r border-gray-100"
              style={{ width: `${cellWidth}%` }}
            >
              {month}
            </div>
          ))}
        </div>

        {/* Farmer rows */}
        {displayFarmers.map((farmer) => (
          <div key={farmer.id} className="border-b border-gray-100">
            {/* Farmer header */}
            <div className="flex hover:bg-gray-50">
              <div className="w-48 shrink-0 p-3 border-r border-gray-200 bg-white sticky left-0">
                <div className="font-semibold text-sm text-gray-900">{farmer.name}</div>
                <div className="text-xs text-gray-500">{farmer.faydaId}</div>
                <div className="text-xs text-green-600">{farmer.crop} • {farmer.totalHa} Ha</div>
              </div>
              <div className="flex-1 flex">
                {MONTHS.map((_, index) => (
                  <div 
                    key={index} 
                    className="shrink-0 h-16 border-r border-gray-100"
                    style={{ width: `${cellWidth}%` }}
                  />
                ))}
              </div>
            </div>
            
            {/* Activity bars */}
            {filterActivities(farmer.activities).map((activity) => {
              const CategoryIcon = ACTIVITY_CATEGORIES[activity.category].icon;
              const activityStyle: React.CSSProperties = {
                position: 'absolute',
                left: `calc(12rem + ${activity.startMonth * (100 / 12)}% + 4px)`,
                width: `calc(${activity.duration * (100 / 12)}% - 8px)`,
                backgroundColor: ACTIVITY_CATEGORIES[activity.category].color,
              };
              
              return (
                <div key={activity.id} className="flex relative hover:bg-gray-50">
                  <div className="w-48 shrink-0 p-2 border-r border-gray-200 bg-white sticky left-0">
                    <div className="flex items-center gap-2">
                      <CategoryIcon className="w-3 h-3" style={{ color: ACTIVITY_CATEGORIES[activity.category].color }} />
                      <span className="text-xs font-medium" style={{ color: ACTIVITY_CATEGORIES[activity.category].color }}>
                        {ACTIVITY_CATEGORIES[activity.category].label}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 flex relative h-10">
                    <div style={activityStyle} className="rounded-md px-2 py-1 flex items-center justify-center text-white text-xs font-medium shadow-sm">
                      {activity.notes}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  // Stats calculation
  const stats = useMemo(() => {
    const allActivities = FARMERS.flatMap(f => f.activities);
    return {
      totalActivities: allActivities.length,
      farmers: FARMERS.length,
      planting: allActivities.filter(a => a.category === 'planting').length,
      harvesting: allActivities.filter(a => a.category === 'harvesting').length,
      irrigation: allActivities.filter(a => a.category === 'irrigation').length,
    };
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Agronomy Calendar</h2>
          <p className="text-gray-500">Gantt chart of farming activities across all plots</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button 
            onClick={() => setShowActivityModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Leaf className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Activities</p>
              <p className="text-xl font-bold text-gray-900">{stats.totalActivities}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <MapPin className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Farmers</p>
              <p className="text-xl font-bold text-gray-900">{stats.farmers}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Leaf className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Planting</p>
              <p className="text-xl font-bold text-gray-900">{stats.planting}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Tractor className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Harvesting</p>
              <p className="text-xl font-bold text-gray-900">{stats.harvesting}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Droplets className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Irrigation</p>
              <p className="text-xl font-bold text-gray-900">{stats.irrigation}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('all')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              viewMode === 'all' ? 'bg-green-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            All Plots
          </button>
          <button
            onClick={() => setViewMode('farmer')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              viewMode === 'farmer' ? 'bg-green-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            By Farmer
          </button>
        </div>
        
        {viewMode === 'farmer' && (
          <select
            value={selectedFarmer || ''}
            onChange={(e) => setSelectedFarmer(e.target.value || null)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl"
          >
            <option value="">All Farmers</option>
            {FARMERS.map(farmer => (
              <option key={farmer.id} value={farmer.id}>{farmer.name} - {farmer.crop}</option>
            ))}
          </select>
        )}

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl"
        >
          <option value="all">All Activities</option>
          {Object.entries(ACTIVITY_CATEGORIES).map(([key, cat]) => (
            <option key={key} value={key}>{cat.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-2 ml-auto">
          <button 
            onClick={() => setCurrentYear(y => y - 1)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="text-lg font-semibold text-gray-900">{currentYear}</span>
          <button 
            onClick={() => setCurrentYear(y => y + 1)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-4">
        {Object.entries(ACTIVITY_CATEGORIES).map(([key, cat]) => {
          const CategoryIcon = cat.icon;
          return (
            <div key={key} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-100">
              <CategoryIcon className="w-4 h-4" style={{ color: cat.color }} />
              <span className="text-xs font-medium text-gray-600">{cat.label}</span>
            </div>
          );
        })}
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {renderCalendar()}
      </div>

      {/* Farmer Details Table */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Farmer Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Farmer</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Fayda ID</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Crop</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Area (Ha)</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Activities</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {FARMERS.map(farmer => (
                <tr key={farmer.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{farmer.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{farmer.faydaId}</td>
                  <td className="px-4 py-3 text-sm text-green-600">{farmer.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{farmer.crop}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{farmer.totalHa}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {farmer.activities.slice(0, 3).map(act => (
                        <span 
                          key={act.id}
                          className="px-2 py-0.5 rounded text-xs text-white"
                          style={{ backgroundColor: ACTIVITY_CATEGORIES[act.category].color }}
                        >
                          {ACTIVITY_CATEGORIES[act.category].label}
                        </span>
                      ))}
                      {farmer.activities.length > 3 && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                          +{farmer.activities.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowActivityModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Activity</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Farmer</label>
                <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl">
                  <option>Select farmer...</option>
                  {FARMERS.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Activity Type</label>
                <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl">
                  <option>Select activity...</option>
                  {Object.entries(ACTIVITY_CATEGORIES).map(([key, cat]) => (
                    <option key={key} value={key}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Month</label>
                  <select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl">
                    {MONTHS.map((m, i) => (
                      <option key={m} value={i}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (months)</label>
                  <input type="number" min="1" max="12" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl" placeholder="1" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea className="w-full px-4 py-2.5 border border-gray-200 rounded-xl" rows={3} placeholder="Activity notes..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowActivityModal(false)}
                className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50"
              >
                Cancel
              </button>
              <button className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700">
                Add Activity
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgronomyCalendar;
