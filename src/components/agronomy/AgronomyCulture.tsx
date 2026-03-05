import React, { useState, useEffect } from 'react';
import { 
  Search, X, Cloud, Droplets, Sun, Sprout, 
  TrendingUp, Calendar, Leaf, AlertTriangle, 
  Info, ArrowRight, BookOpen, Wheat, Coffee, Carrot, Apple, Bean, MapPin, Plus
} from 'lucide-react';
import { CROP_FAMILIES, CropGuide } from './cropTypes';
import { CROP_DATABASE } from './cropDatabase';
import { EXTRA_CROPS } from './cropDatabaseExtra';

const AgronomyCulture: React.FC = () => {
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<CropGuide | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [customCrops, setCustomCrops] = useState<CropGuide[]>(() => {
    const saved = localStorage.getItem('customCrops');
    return saved ? JSON.parse(saved) : [];
  });

  // Save custom crops to localStorage
  useEffect(() => {
    localStorage.setItem('customCrops', JSON.stringify(customCrops));
  }, [customCrops]);

  // Combine both databases with custom crops
  const ALL_CROPS = [...CROP_DATABASE, ...EXTRA_CROPS, ...customCrops];

  // Filter crops based on family and search
  const filteredCrops = ALL_CROPS.filter(crop => {
    const matchesFamily = selectedFamily === 'all' || crop.family === selectedFamily;
    const matchesSearch = crop.nameAm.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         crop.nameEn.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFamily && matchesSearch;
  });

  // Get crop count per family
  const getFamilyCount = (family: string) => {
    if (family === 'all') return ALL_CROPS.length;
    return ALL_CROPS.filter(c => c.family === family).length;
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-green-600" />
            Agronomy Culture
          </h1>
          <p className="text-gray-600">
            Crop Management and Culture Tracking
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium flex items-center gap-2 hover:bg-green-700 transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Add Crop
        </button>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search crops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        {/* Family Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedFamily('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              selectedFamily === 'all'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All ({getFamilyCount('all')})
          </button>
          {CROP_FAMILIES.map(family => (
            <button
              key={family.id}
              onClick={() => setSelectedFamily(family.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                selectedFamily === family.id
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <span>{family.emoji}</span>
              <span className="hidden sm:inline">{family.nameEn}</span>
              <span className="text-xs opacity-70">({getFamilyCount(family.id)})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Crops Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {filteredCrops.map(crop => (
          <button
            key={crop.id}
            onClick={() => setSelectedCrop(crop)}
            className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-lg hover:border-green-300 transition-all duration-200 group text-left"
          >
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
              {crop.emoji}
            </div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">{crop.nameEn}</h3>
            <p className="text-xs text-gray-500 mb-2">{crop.nameEn}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">
                {crop.daysToMaturity} days
              </span>
              <div className="flex items-center gap-1 text-gray-400">
                {crop.waterNeed === 'high' && <Droplets className="w-3 h-3 text-green-500" />}
                {crop.waterNeed === 'medium' && <Droplets className="w-3 h-3 text-blue-400" />}
                {crop.waterNeed === 'low' && <Droplets className="w-3 h-3 text-blue-300" />}
                <Sun className={`w-3 h-3 ${crop.sunNeed === 'high' ? 'text-yellow-500' : 'text-yellow-400'}`} />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* No results message */}
      {filteredCrops.length === 0 && (
        <div className="text-center py-12">
          <Sprout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No crops found</p>
          <p className="text-gray-400 text-sm">Try a different search</p>
        </div>
      )}

      {/* Crop Detail Modal */}
      {selectedCrop && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedCrop(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-linear-to-r from-green-600 to-green-700 text-white p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{selectedCrop.emoji}</div>
                  <div>
                    <h2 className="text-3xl font-bold">{selectedCrop.nameAm}</h2>
                    <p className="text-xl opacity-90">{selectedCrop.nameEn}</p>
                    <p className="text-sm opacity-75 italic">{selectedCrop.scientificName}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedCrop(null)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-180px)] p-6">
              {/* Quick Info Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <Calendar className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <p className="text-xs text-green-600 font-medium">Growth Period</p>
                  <p className="text-lg font-bold text-green-900">{selectedCrop.daysToMaturity} days</p>
                  <p className="text-xs text-green-500">Days to Maturity</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <Droplets className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <p className="text-xs text-green-600 font-medium">Water Need</p>
                  <p className="text-lg font-bold text-green-900 capitalize">{selectedCrop.waterNeed}</p>
                  <p className="text-xs text-green-500">Water Need</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4 text-center">
                  <Sun className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                  <p className="text-xs text-yellow-600 font-medium">Sun Need</p>
                  <p className="text-lg font-bold text-yellow-900 capitalize">{selectedCrop.sunNeed}</p>
                  <p className="text-xs text-yellow-500">Sun Need</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center">
                  <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-xs text-purple-600 font-medium">Yield Potential</p>
                  <p className="text-lg font-bold text-purple-900">{selectedCrop.harvest.yieldPerHa} kg/ha</p>
                  <p className="text-xs text-purple-500">Yield kg/Ha</p>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5 text-green-600" />
                  Description
                </h3>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-gray-700 mb-2"><strong>🇪🇹</strong> {selectedCrop.descriptionAm}</p>
                  <p className="text-gray-600"><strong>🇬🇧</strong> {selectedCrop.descriptionEn}</p>
                </div>
              </div>

              {/* Climate Requirements */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-green-600" />
                  Climate Requirements
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-green-600">Altitude</p>
                    <p className="font-semibold">{selectedCrop.climate.altitudeMin}-{selectedCrop.climate.altitudeMax} m</p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-3">
                    <p className="text-xs text-orange-600">Temperature</p>
                    <p className="font-semibold">{selectedCrop.climate.tempMin}-{selectedCrop.climate.tempMax}°C</p>
                  </div>
                  <div className="bg-cyan-50 rounded-lg p-3">
                    <p className="text-xs text-cyan-600">Rainfall</p>
                    <p className="font-semibold">{selectedCrop.climate.rainfallMin}-{selectedCrop.climate.rainfallMax} mm</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600">Soil Type</p>
                    <p className="font-semibold capitalize">{selectedCrop.soilType.join(', ')}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600">pH Range</p>
                    <p className="font-semibold">{selectedCrop.phMin}-{selectedCrop.phMax}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-600">Growth Cycle</p>
                    <p className="font-semibold capitalize">{selectedCrop.growthCycle}</p>
                  </div>
                </div>
              </div>

              {/* Planting & Harvest Seasons */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                    <Sprout className="w-5 h-5" />
                    Planting Season
                  </h3>
                  <p className="text-green-900 font-medium">{selectedCrop.plantingSeasonAm}</p>
                  <p className="text-green-700 text-sm">{selectedCrop.plantingSeasonEn}</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4">
                  <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Harvest Season
                  </h3>
                  <p className="text-amber-900 font-medium">{selectedCrop.harvestSeasonAm}</p>
                  <p className="text-amber-700 text-sm">{selectedCrop.harvestSeasonEn}</p>
                </div>
              </div>

              {/* Growth Stages */}
              {selectedCrop.growthStages.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Growth Stages
                  </h3>
                  <div className="space-y-3">
                    {selectedCrop.growthStages.map((stage, idx) => (
                      <div key={idx} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-gray-900">{stage.stageAm}</span>
                          <span className="text-sm text-gray-500">{stage.stageEn}</span>
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">
                            {stage.durationDays} days
                          </span>
                        </div>
                        {stage.activities.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {stage.activities.map((activity, i) => (
                              <span key={i} className="bg-white border border-gray-200 px-2 py-1 rounded text-xs text-gray-600">
                                {activity}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diseases & Pests */}
              {(selectedCrop.commonDiseases.length > 0 || selectedCrop.commonPests.length > 0) && (
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  {selectedCrop.commonDiseases.length > 0 && (
                    <div className="bg-red-50 rounded-xl p-4">
                      <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Diseases
                      </h3>
                      <div className="space-y-3">
                        {selectedCrop.commonDiseases.map((disease, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-gray-900">{disease.nameAm}</span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                disease.severity === 'high' ? 'bg-red-100 text-red-700' :
                                disease.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {disease.severity}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{disease.symptoms}</p>
                            <p className="text-xs text-gray-500 mt-2"><strong>Treatment:</strong> {disease.treatment}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedCrop.commonPests.length > 0 && (
                    <div className="bg-orange-50 rounded-xl p-4">
                      <h3 className="font-bold text-orange-800 mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Pests
                      </h3>
                      <div className="space-y-3">
                        {selectedCrop.commonPests.map((pest, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3">
                            <div className="font-semibold text-gray-900">{pest.nameAm}</div>
                            <p className="text-sm text-gray-600">{pest.description}</p>
                            <p className="text-xs text-gray-500 mt-1"><strong>Damage:</strong> {pest.damage}</p>
                            <p className="text-xs text-gray-500"><strong>Control:</strong> {pest.control}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Harvest Info */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-600" />
                  Harvest Information
                </h3>
                <div className="bg-amber-50 rounded-xl p-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-amber-700 font-medium">Indicators</p>
                      <ul className="mt-1 space-y-1">
                        {selectedCrop.harvest.indicators.map((ind, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-center gap-2">
                            <ArrowRight className="w-3 h-3 text-amber-500" /> {ind}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm text-amber-700 font-medium">Method</p>
                      <p className="text-gray-700">{selectedCrop.harvest.method}</p>
                      <p className="text-sm text-amber-700 font-medium mt-3">Storage</p>
                      <p className="text-gray-700">{selectedCrop.harvest.storage}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Market Info */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  Market Information
                </h3>
                <div className="bg-purple-50 rounded-xl p-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-purple-700 font-medium">Demand</p>
                      <p className="text-gray-900 font-semibold">{selectedCrop.market.demandAm}</p>
                      <p className="text-gray-600 text-sm">{selectedCrop.market.demandEn}</p>
                    </div>
                    <div>
                      <p className="text-sm text-purple-700 font-medium">Price Range</p>
                      <p className="text-gray-900 font-semibold">{selectedCrop.market.priceRange}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-purple-700 font-medium">Main Markets</p>
                      <p className="text-gray-700">{selectedCrop.market.mainMarkets.join(', ')}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Uses & Nutritional */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-bold text-green-800 mb-3">Uses</h3>
                  <ul className="space-y-2">
                    {selectedCrop.usesAm.map((use, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <Leaf className="w-4 h-4 text-green-500" />
                        {use}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="font-bold text-green-800 mb-3">Nutritional Value</h3>
                  {selectedCrop.nutritionalValue && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-white rounded p-2">
                          <span className="text-gray-500">Calories:</span>
                          <span className="font-semibold ml-1">{selectedCrop.nutritionalValue.calories} kcal</span>
                        </div>
                        <div className="bg-white rounded p-2">
                          <span className="text-gray-500">Protein:</span>
                          <span className="font-semibold ml-1">{selectedCrop.nutritionalValue.protein}g</span>
                        </div>
                        <div className="bg-white rounded p-2">
                          <span className="text-gray-500">Carbs:</span>
                          <span className="font-semibold ml-1">{selectedCrop.nutritionalValue.carbs}g</span>
                        </div>
                        <div className="bg-white rounded p-2">
                          <span className="text-gray-500">Fiber:</span>
                          <span className="font-semibold ml-1">{selectedCrop.nutritionalValue.fiber}g</span>
                        </div>
                      </div>
                      {selectedCrop.nutritionalValue.vitamins.length > 0 && (
                        <div>
                          <p className="text-xs text-green-600 font-medium">Vitamins:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedCrop.nutritionalValue.vitamins.map((v, i) => (
                              <span key={i} className="bg-white text-xs px-2 py-1 rounded">{v}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {selectedCrop.nutritionalValue.minerals.length > 0 && (
                        <div>
                          <p className="text-xs text-green-600 font-medium">Minerals:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedCrop.nutritionalValue.minerals.map((m, i) => (
                              <span key={i} className="bg-white text-xs px-2 py-1 rounded">{m}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Regional Info */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                  Regional Information (Ethiopia)
                </h3>
                <div className="bg-indigo-50 rounded-xl p-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-indigo-700 font-medium">Growing Regions</p>
                      <p className="text-gray-700">{selectedCrop.mainRegionsAm.join(', ')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-indigo-700 font-medium">Varieties</p>
                      <p className="text-gray-700">{selectedCrop.varietiesAm.join(', ')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Add Custom Crop Modal */}
      {showAddModal && (
        <AddCropModal
          onClose={() => setShowAddModal(false)}
          onSave={(crop) => {
            setCustomCrops([...customCrops, { ...crop, id: `custom-${Date.now()}` }]);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
};

// Add Crop Modal Component
interface AddCropModalProps {
  onClose: () => void;
  onSave: (crop: Omit<CropGuide, 'id'>) => void;
}

const AddCropModal: React.FC<AddCropModalProps> = ({ onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'health'>('overview');
  const [formData, setFormData] = useState<Partial<CropGuide>>({
    nameAm: '',
    nameEn: '',
    scientificName: '',
    family: 'cereals',
    descriptionAm: '',
    descriptionEn: '',
    emoji: '🌱',
    daysToMaturity: 90,
    waterNeed: 'medium',
    sunNeed: 'high',
    growthCycle: 'annual',
    plantingSeasonAm: '',
    plantingSeasonEn: '',
    harvestSeasonAm: '',
    harvestSeasonEn: '',
    soilType: ['loam'],
    phMin: 6.0,
    phMax: 7.0,
    climate: {
      altitudeMin: 1500,
      altitudeMax: 2500,
      tempMin: 15,
      tempMax: 25,
      rainfallMin: 500,
      rainfallMax: 1000,
      humidity: 'medium'
    },
    growthStages: [],
    commonDiseases: [],
    commonPests: [],
    harvest: {
      timingAm: '',
      timingEn: '',
      indicators: [],
      method: '',
      storage: '',
      yieldPerHa: 0
    },
    maintenanceTips: [],
    fertilizerSchedule: [],
    market: {
      demandAm: '',
      demandEn: '',
      priceRange: '',
      mainMarkets: [],
      exportPotential: false
    },
    usesAm: [],
    usesEn: [],
    mainRegionsAm: [],
    mainRegionsEn: [],
    varietiesAm: [],
    varietiesEn: []
  });

  const [diseaseInput, setDiseaseInput] = useState({ nameAm: '', nameEn: '', symptoms: '', treatment: '' });
  const [pestInput, setPestInput] = useState({ nameAm: '', nameEn: '', description: '', damage: '', control: '' });
  const [stageInput, setStageInput] = useState({ stageAm: '', stageEn: '', durationDays: 0, activities: '' });

  const handleSave = () => {
    if (!formData.nameAm || !formData.nameEn) {
      alert('Please fill in at least the crop name');
      return;
    }
    onSave(formData as Omit<CropGuide, 'id'>);
  };

  const addDisease = () => {
    if (diseaseInput.nameAm) {
      setFormData({
        ...formData,
        commonDiseases: [...(formData.commonDiseases || []), { ...diseaseInput, severity: 'medium' as const, prevention: '' }]
      });
      setDiseaseInput({ nameAm: '', nameEn: '', symptoms: '', treatment: '' });
    }
  };

  const addPest = () => {
    if (pestInput.nameAm) {
      setFormData({
        ...formData,
        commonPests: [...(formData.commonPests || []), pestInput]
      });
      setPestInput({ nameAm: '', nameEn: '', description: '', damage: '', control: '' });
    }
  };

  const addStage = () => {
    if (stageInput.stageAm) {
      setFormData({
        ...formData,
        growthStages: [...(formData.growthStages || []), { ...stageInput, activities: stageInput.activities.split(',').map(a => a.trim()) }]
      });
      setStageInput({ stageAm: '', stageEn: '', durationDays: 0, activities: '' });
    }
  };

  const emojis = ['🌱', '🌾', '🌽', '🥔', '🥕', '🍅', '🫘', '🧅', '🧄', '🌶️', '🥬', '🍆', '🍇', '🍎', '🍊', '🍌', '☕', '🌻', '🫘', '🥜'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-linear-to-r from-green-600 to-green-700 text-white p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Custom Crop
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          {(['overview', 'calendar', 'health'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-green-50 text-green-700 border-b-2 border-green-600'
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name (English) *</label>
                <input
                  type="text"
                  value={formData.nameEn}
                  onChange={e => setFormData({ ...formData, nameEn: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., Maize"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name (Amharic)</label>
                <input
                  type="text"
                  value={formData.nameAm}
                  onChange={e => setFormData({ ...formData, nameAm: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="ምርጥ"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scientific Name</label>
                <input
                  type="text"
                  value={formData.scientificName}
                  onChange={e => setFormData({ ...formData, scientificName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  placeholder="Zea mays"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Emoji</label>
                <div className="flex flex-wrap gap-2">
                  {emojis.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({ ...formData, emoji })}
                      className={`text-2xl p-2 rounded-lg border-2 ${
                        formData.emoji === emoji ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Crop Family</label>
                <select
                  value={formData.family}
                  onChange={e => setFormData({ ...formData, family: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  {CROP_FAMILIES.map(f => (
                    <option key={f.id} value={f.id}>{f.emoji} {f.nameEn}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (English)</label>
                <textarea
                  value={formData.descriptionEn}
                  onChange={e => setFormData({ ...formData, descriptionEn: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="Describe the crop..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Amharic)</label>
                <textarea
                  value={formData.descriptionAm}
                  onChange={e => setFormData({ ...formData, descriptionAm: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="ስለ እህሉ መግለጫ..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Days to Maturity</label>
                  <input
                    type="number"
                    value={formData.daysToMaturity}
                    onChange={e => setFormData({ ...formData, daysToMaturity: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Growth Cycle</label>
                  <select
                    value={formData.growthCycle}
                    onChange={e => setFormData({ ...formData, growthCycle: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  >
                    <option value="annual">Annual</option>
                    <option value="perennial">Perennial</option>
                    <option value="biennial">Biennial</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Water Need</label>
                  <select
                    value={formData.waterNeed}
                    onChange={e => setFormData({ ...formData, waterNeed: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sun Need</label>
                  <select
                    value={formData.sunNeed}
                    onChange={e => setFormData({ ...formData, sunNeed: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Planting Season (English)</label>
                  <input
                    type="text"
                    value={formData.plantingSeasonEn}
                    onChange={e => setFormData({ ...formData, plantingSeasonEn: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="e.g., March - May"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Planting Season (Amharic)</label>
                  <input
                    type="text"
                    value={formData.plantingSeasonAm}
                    onChange={e => setFormData({ ...formData, plantingSeasonAm: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="ሚያዚያ - ግንቦት"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Season (English)</label>
                  <input
                    type="text"
                    value={formData.harvestSeasonEn}
                    onChange={e => setFormData({ ...formData, harvestSeasonEn: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="e.g., August - October"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Season (Amharic)</label>
                  <input
                    type="text"
                    value={formData.harvestSeasonAm}
                    onChange={e => setFormData({ ...formData, harvestSeasonAm: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="ነሐሴ - ጥቅምት"
                  />
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Growth Stages</h4>
                <div className="bg-gray-50 p-3 rounded-lg space-y-2 mb-3">
                  <input
                    type="text"
                    value={stageInput.stageEn}
                    onChange={e => setStageInput({ ...stageInput, stageEn: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Stage name (English)"
                  />
                  <input
                    type="text"
                    value={stageInput.stageAm}
                    onChange={e => setStageInput({ ...stageInput, stageAm: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Stage name (Amharic)"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={stageInput.durationDays}
                      onChange={e => setStageInput({ ...stageInput, durationDays: parseInt(e.target.value) || 0 })}
                      className="w-24 px-2 py-1 border rounded text-sm"
                      placeholder="Days"
                    />
                    <input
                      type="text"
                      value={stageInput.activities}
                      onChange={e => setStageInput({ ...stageInput, activities: e.target.value })}
                      className="flex-1 px-2 py-1 border rounded text-sm"
                      placeholder="Activities (comma separated)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addStage}
                    className="w-full py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                  >
                    + Add Stage
                  </button>
                </div>
                {formData.growthStages && formData.growthStages.length > 0 && (
                  <div className="space-y-1">
                    {formData.growthStages.map((stage, i) => (
                      <div key={i} className="flex justify-between items-center bg-white p-2 rounded text-sm">
                        <span>{stage.stageEn} ({stage.durationDays} days)</span>
                        <button
                          onClick={() => setFormData({
                            ...formData,
                            growthStages: formData.growthStages!.filter((_, idx) => idx !== i)
                          })}
                          className="text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Altitude Range (m)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={formData.climate?.altitudeMin}
                      onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, altitudeMin: parseInt(e.target.value) || 0 } })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      value={formData.climate?.altitudeMax}
                      onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, altitudeMax: parseInt(e.target.value) || 0 } })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Max"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temperature Range (°C)</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={formData.climate?.tempMin}
                      onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, tempMin: parseInt(e.target.value) || 0 } })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      value={formData.climate?.tempMax}
                      onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, tempMax: parseInt(e.target.value) || 0 } })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Max"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rainfall Range (mm)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={formData.climate?.rainfallMin}
                    onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, rainfallMin: parseInt(e.target.value) || 0 } })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Min"
                  />
                  <input
                    type="number"
                    value={formData.climate?.rainfallMax}
                    onChange={e => setFormData({ ...formData, climate: { ...formData.climate!, rainfallMax: parseInt(e.target.value) || 0 } })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Max"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">pH Range</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={formData.phMin}
                      onChange={e => setFormData({ ...formData, phMin: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Min"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={formData.phMax}
                      onChange={e => setFormData({ ...formData, phMax: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Max"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Soil Type</label>
                  <select
                    multiple
                    value={formData.soilType}
                    onChange={e => setFormData({ ...formData, soilType: Array.from(e.target.selectedOptions, o => o.value as any) })}
                    className="w-full px-3 py-2 border rounded-lg"
                    size={3}
                  >
                    <option value="clay">Clay</option>
                    <option value="loam">Loam</option>
                    <option value="sandy">Sandy</option>
                    <option value="volcanic">Volcanic</option>
                    <option value="alluvial">Alluvial</option>
                    <option value="sandy_loam">Sandy Loam</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'health' && (
            <div className="space-y-4">
              {/* Diseases Section */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  Diseases
                </h4>
                <div className="space-y-2 mb-3">
                  <input
                    type="text"
                    value={diseaseInput.nameEn}
                    onChange={e => setDiseaseInput({ ...diseaseInput, nameEn: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Disease name (English)"
                  />
                  <input
                    type="text"
                    value={diseaseInput.nameAm}
                    onChange={e => setDiseaseInput({ ...diseaseInput, nameAm: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Disease name (Amharic)"
                  />
                  <input
                    type="text"
                    value={diseaseInput.symptoms}
                    onChange={e => setDiseaseInput({ ...diseaseInput, symptoms: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Symptoms"
                  />
                  <input
                    type="text"
                    value={diseaseInput.treatment}
                    onChange={e => setDiseaseInput({ ...diseaseInput, treatment: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Treatment"
                  />
                  <button
                    type="button"
                    onClick={addDisease}
                    className="w-full py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                  >
                    + Add Disease
                  </button>
                </div>
                {formData.commonDiseases && formData.commonDiseases.length > 0 && (
                  <div className="space-y-1">
                    {formData.commonDiseases.map((disease, i) => (
                      <div key={i} className="flex justify-between items-center bg-white p-2 rounded text-sm border">
                        <span>{disease.nameEn}</span>
                        <button
                          onClick={() => setFormData({
                            ...formData,
                            commonDiseases: formData.commonDiseases!.filter((_, idx) => idx !== i)
                          })}
                          className="text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pests Section */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  Pests
                </h4>
                <div className="space-y-2 mb-3">
                  <input
                    type="text"
                    value={pestInput.nameEn}
                    onChange={e => setPestInput({ ...pestInput, nameEn: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Pest name (English)"
                  />
                  <input
                    type="text"
                    value={pestInput.nameAm}
                    onChange={e => setPestInput({ ...pestInput, nameAm: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Pest name (Amharic)"
                  />
                  <input
                    type="text"
                    value={pestInput.description}
                    onChange={e => setPestInput({ ...pestInput, description: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Description"
                  />
                  <input
                    type="text"
                    value={pestInput.damage}
                    onChange={e => setPestInput({ ...pestInput, damage: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Damage"
                  />
                  <input
                    type="text"
                    value={pestInput.control}
                    onChange={e => setPestInput({ ...pestInput, control: e.target.value })}
                    className="w-full px-2 py-1 border rounded text-sm"
                    placeholder="Control"
                  />
                  <button
                    type="button"
                    onClick={addPest}
                    className="w-full py-1 bg-orange-100 text-orange-700 rounded text-sm hover:bg-orange-200"
                  >
                    + Add Pest
                  </button>
                </div>
                {formData.commonPests && formData.commonPests.length > 0 && (
                  <div className="space-y-1">
                    {formData.commonPests.map((pest, i) => (
                      <div key={i} className="flex justify-between items-center bg-white p-2 rounded text-sm border">
                        <span>{pest.nameEn}</span>
                        <button
                          onClick={() => setFormData({
                            ...formData,
                            commonPests: formData.commonPests!.filter((_, idx) => idx !== i)
                          })}
                          className="text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Save Crop
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgronomyCulture;
