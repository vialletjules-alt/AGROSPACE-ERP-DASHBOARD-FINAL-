import React from 'react';
import { MapPin, Calendar, Ruler, Leaf } from 'lucide-react';

interface PlotCardProps {
  id?: string;
  name?: string;
  area?: number;
  region?: string;
  crop?: string;
  lastUpdated?: string;
  status?: string;
  farmerName?: string;
  plotId?: string;
  variety?: string;
  healthScore?: number;
  photoUrl?: string;
  onClick?: () => void;
}

export const PlotCard: React.FC<PlotCardProps> = ({
  id,
  name,
  area,
  region,
  crop,
  lastUpdated,
  status,
  farmerName,
  plotId,
  variety,
  healthScore,
  photoUrl,
  onClick
}) => {
  const statusColors = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    archived: 'bg-gray-100 text-gray-800'
  };

  return (
    <div 
      className="bg-white rounded-2xl shadow-md p-2 hover:shadow-lg transition-shadow"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-sm text-gray-900">{name || farmerName || plotId}</h3>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
          {status}
        </span>
      </div>
      
      <div className="space-y-1 text-xs text-gray-600">
        <div className="flex items-center gap-1">
          <Ruler size={12} />
          <span>{area} ha</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin size={12} />
          <span>{region || crop}</span>
        </div>
        <div className="flex items-center gap-1">
          <Leaf size={12} />
          <span>{variety || crop}</span>
        </div>
        {healthScore !== undefined && (
          <div className="flex items-center gap-1">
            <span className="text-green-600 font-medium">Health: {healthScore}%</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Calendar size={12} />
          <span>{lastUpdated}</span>
        </div>
      </div>
    </div>
  );
};

interface PlotCardsGridProps {
  children: React.ReactNode;
}

export const PlotCardsGrid: React.FC<PlotCardsGridProps> = ({ children }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {children}
    </div>
  );
};

export default PlotCard;
