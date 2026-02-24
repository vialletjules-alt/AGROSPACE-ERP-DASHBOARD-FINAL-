import React, { useState } from 'react';
import { 
  Search, X, Cloud, Droplets, Sun, Sprout, 
  TrendingUp, Calendar, Leaf, AlertTriangle, 
  Info, ArrowRight, BookOpen, Wheat, Coffee, Carrot, Apple, Bean, MapPin
} from 'lucide-react';
import { CROP_FAMILIES, CropGuide } from './cropTypes';
import { CROP_DATABASE } from './cropDatabase';
import { EXTRA_CROPS } from './cropDatabaseExtra';

const AgronomyCulture: React.FC = () => {
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<CropGuide | null>(null);

  // Combine both databases
  const ALL_CROPS = [...CROP_DATABASE, ...EXTRA_CROPS];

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-green-600" />
          Agronomy Culture
        </h1>
        <p className="text-gray-600">
          Crop Management and Culture Tracking
        </p>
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
                {crop.waterNeed === 'high' && <Droplets className="w-3 h-3 text-blue-500" />}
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
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <Calendar className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-xs text-blue-600 font-medium">Growth Period</p>
                  <p className="text-lg font-bold text-blue-900">{selectedCrop.daysToMaturity} days</p>
                  <p className="text-xs text-blue-500">Days to Maturity</p>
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
                  <Cloud className="w-5 h-5 text-blue-600" />
                  Climate Requirements
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-blue-600">Altitude</p>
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
                <div className="bg-blue-50 rounded-xl p-4">
                  <h3 className="font-bold text-blue-800 mb-3">Uses</h3>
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
    </div>
  );
};

export default AgronomyCulture;
