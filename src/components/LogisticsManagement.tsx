import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, Phone, Search, Star, Map, Navigation,
  Package, X, Check, ChevronRight, PhoneCall,
  Car, MapPinned
} from 'lucide-react';
import { Driver, MatchedDriver, VEHICLE_LABELS, PRODUCT_TYPES } from './logistics/types.ts';
import { SAMPLE_DRIVERS } from './logistics/data.ts';

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1600px',
    margin: '0 auto',
    background: '#ffffff',
    minHeight: 'calc(100vh - 80px)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '24px',
  },
  headerIcon: {
    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    padding: '12px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
  },
  headerTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#064e3b',
  },
  headerSubtitle: {
    margin: '2px 0 0',
    color: '#64748b',
    fontSize: '13px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: '1px solid #e2e8f0',
    marginBottom: '20px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    background: 'white',
    transition: 'all 0.2s ease' as const,
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    background: 'white',
    cursor: 'pointer',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.2s ease' as const,
    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.2)',
    width: '100%' as const,
  },
  secondaryButton: {
    background: 'white',
    color: '#059669',
    border: '1px solid #059669',
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statCard: {
    background: 'white',
    borderRadius: '14px',
    padding: '16px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    border: '1px solid #e2e8f0',
    textAlign: 'center' as const,
  },
  badge: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '600',
  },
};

// Status Badge Component
const StatusBadge: React.FC<{ available: boolean }> = ({ available }) => (
  <span style={{
    ...styles.badge,
    background: available ? '#dcfce7' : '#fee2e2',
    color: available ? '#166534' : '#dc2626',
    border: `1px solid ${available ? 'rgba(22, 101, 52, 0.3)' : 'rgba(220, 38, 38, 0.3)'}`,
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

// Map Marker Component for showing drivers on map
const MapMarkers: React.FC<{ drivers: Driver[]; onDriverClick?: (driver: Driver) => void }> = ({ drivers, onDriverClick }) => {
  // Convert GPS coordinates to map positions
  // Ethiopia bounds: lat 3.5-15, lon 33-48
  const getPositionFromCoords = (lat: number, lon: number, idx: number, allDrivers: Driver[]) => {
    const minLat = 3.5, maxLat = 15;
    const minLon = 33, maxLon = 48;
    
    // Map to percentage (with some padding)
    let top = ((maxLat - lat) / (maxLat - minLat)) * 80 + 10; // 10-90%
    let left = ((lon - minLon) / (maxLon - minLon)) * 80 + 10; // 10-90%
    
    // Check for nearby drivers and add offset to prevent superposition
    const nearbyDrivers = allDrivers.slice(0, idx).filter(d => {
      const dTop = ((maxLat - d.currentLocation.latitude) / (maxLat - minLat)) * 80 + 10;
      const dLeft = ((d.currentLocation.longitude - minLon) / (maxLon - minLon)) * 80 + 10;
      return Math.abs(dTop - top) < 5 && Math.abs(dLeft - left) < 5;
    });
    
    // Add offset based on number of nearby drivers
    if (nearbyDrivers.length > 0) {
      const offset = Math.min(nearbyDrivers.length * 3, 15); // Max 15% offset
      top = top + (idx % 2 === 0 ? offset : -offset);
      left = left + (idx % 3 === 0 ? offset : -offset);
    }
    
    // Clamp values to stay within map bounds
    top = Math.max(5, Math.min(95, top));
    left = Math.max(5, Math.min(95, left));
    
    return { top: `${top}%`, left: `${left}%` };
  };
  
  return (
    <>
      {drivers.slice(0, 10).map((driver, idx) => {
        const position = getPositionFromCoords(driver.currentLocation.latitude, driver.currentLocation.longitude, idx, drivers);
        return (
        <motion.div
          key={driver.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: idx * 0.1 }}
          style={{
            position: 'absolute',
            top: position.top,
            left: position.left,
            transform: 'translate(-50%, -50%)',
            zIndex: 10,
            cursor: 'pointer',
          }}
          onClick={() => onDriverClick && onDriverClick(driver)}
          title={`${driver.name} - ${driver.baseCity}`}
        >
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: driver.available ? '#22c55e' : '#94a3b8',
            border: '3px solid white',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Truck size={12} color="white" />
          </div>
        </motion.div>
      )})}
    </>
  );
};

// Main Logistics Component
const LogisticsManagement: React.FC = () => {
  const [query, setQuery] = useState({
    id: '',
    productType: '',
    sponsorName: '',
    origin: '',
    destination: '',
    volume: 0,
    urgency: 'normal' as 'normal' | 'urgent' | 'emergency',
    createdAt: new Date(),
  });
  const [matchedDrivers, setMatchedDrivers] = useState<MatchedDriver[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showDriverCards, setShowDriverCards] = useState(false);

  const availableDrivers = SAMPLE_DRIVERS.filter(d => d.available);
  const totalDrivers = SAMPLE_DRIVERS.length;

  const findDrivers = () => {
    let results = [...SAMPLE_DRIVERS];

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
      
      if (query.volume > 0 && driver.capacity < query.volume * 1.5) {
        matchScore -= 30;
        matchReasons.push('Capacity constraint');
      }
      matchScore += (driver.rating - 4) * 10;
      if (driver.available) {
        matchScore += 15;
        matchReasons.push('Available immediately');
      }

      const proposedPrice = driver.route.distance * driver.pricePerKm;

      return {
        ...driver,
        matchScore: Math.min(100, Math.max(0, matchScore)),
        matchReasons,
        proposedPrice,
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    setMatchedDrivers(matched);
    setShowResults(true);
    setShowDriverCards(true);
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    findDrivers();
  };

  const handleDriverSelect = (driver: Driver) => {
    setSelectedDriver(driver);
    setShowModal(true);
  };

  const handleAssignJob = (driver: Driver) => {
    alert(`Job assigned to ${driver.name}!\n\nPhone: ${driver.phone1}\nVehicle: ${driver.vehiclePlate}\nDestination: ${driver.route.destination}`);
    setShowModal(false);
  };

  const allDestinations = useMemo(() => {
    const destinations = new Set<string>();
    SAMPLE_DRIVERS.forEach(d => {
      destinations.add(d.route.destination);
      destinations.add(d.route.origin);
      destinations.add(d.baseCity);
    });
    return Array.from(destinations).sort();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerIcon}>
          <Truck size={24} color="white" />
        </div>
        <div>
          <h1 style={styles.headerTitle}>Logistics Management</h1>
          <p style={styles.headerSubtitle}>Transport Coordination & Driver Matching</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <motion.div whileHover={{ scale: 1.02 }} style={styles.statCard}>
          <Truck size={24} style={{ color: '#059669', marginBottom: '8px' }} />
          <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#064e3b' }}>{totalDrivers}</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' as const }}>Total Drivers</p>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} style={styles.statCard}>
          <Check size={24} style={{ color: '#059669', marginBottom: '8px' }} />
          <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#064e3b' }}>Available</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' as const }}>Ready for Jobs</p>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} style={styles.statCard}>
          <MapPinned size={24} style={{ color: '#059669', marginBottom: '8px' }} />
          <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#064e3b' }}>{allDestinations.length}</p>
          <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase' as const }}>Destinations</p>
        </motion.div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '20px' }}>
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            style={styles.card}
          >
            <h3 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={18} style={{ color: '#059669' }} />
              Find Transport
            </h3>

            <form onSubmit={handleQuerySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>PRODUCT TYPE</label>
                <select
                  value={query.productType}
                  onChange={(e) => setQuery({ ...query, productType: e.target.value })}
                  style={styles.select}
                >
                  <option value="">Select product...</option>
                  {PRODUCT_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>SPONSOR NAME</label>
                <input
                  type="text"
                  value={query.sponsorName}
                  onChange={(e) => setQuery({ ...query, sponsorName: e.target.value })}
                  placeholder="Company or individual name..."
                  style={styles.input}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>ORIGIN (DEPARTURE CITY)</label>
                <input
                  type="text"
                  value={query.origin}
                  onChange={(e) => setQuery({ ...query, origin: e.target.value })}
                  placeholder="Enter departure city..."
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>DESTINATION (ROAD)</label>
                <input
                  type="text"
                  value={query.destination}
                  onChange={(e) => setQuery({ ...query, destination: e.target.value })}
                  placeholder="Enter destination city..."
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
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>VOLUME (TONS)</label>
                <input
                  type="number"
                  value={query.volume || ''}
                  onChange={(e) => setQuery({ ...query, volume: parseFloat(e.target.value) || 0 })}
                  placeholder="Enter volume to transport..."
                  min="0"
                  step="0.5"
                  style={styles.input}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#64748b', marginBottom: '6px' }}>URGENCY</label>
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
                        border: query.urgency === level ? '1px solid #059669' : '1px solid #e2e8f0',
                        background: query.urgency === level ? '#059669' : 'white',
                        color: query.urgency === level ? 'white' : '#64748b',
                        borderRadius: '8px',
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

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={styles.primaryButton}
              >
                <Search size={16} />
                Find Drivers
              </motion.button>
            </form>
          </motion.div>
        </div>

        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ ...styles.card, padding: 0, overflow: 'hidden', height: 'calc(100vh - 280px)', minHeight: '550px' }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Map size={18} style={{ color: '#059669' }} />
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>Ethiopia Transport Network</span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ padding: '4px 10px', borderRadius: '10px', fontSize: '11px', background: '#dcfce7', color: '#166534', fontWeight: '600' }}>
                  {availableDrivers.length} Available
                </span>
              </div>
            </div>

            <div style={{ width: '100%', height: '100%', position: 'relative' as const }}>
              {/* OpenStreetMap iframe for Ethiopia */}
              <iframe
                src="https://www.openstreetmap.org/export/embed.html?bbox=32.0%2C3.0%2C48.0%2C15.0&amp;layer=mapnik&amp;marker=9.0%2C40.5"
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: '0 0 16px 16px',
                }}
                title="Ethiopia Map"
              />

              {/* Driver Markers Overlay */}
              <MapMarkers 
                drivers={showResults && matchedDrivers.length > 0 ? matchedDrivers : SAMPLE_DRIVERS} 
                onDriverClick={(driver) => {
                  setSelectedDriver(driver);
                  setShowModal(true);
                }}
              />

              <div style={{
                position: 'absolute',
                bottom: '16px',
                left: '16px',
                background: 'white',
                padding: '12px 16px',
                borderRadius: '10px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              }}>
                <p style={{ margin: '0 0 8px', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' as const }}>Legend</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e' }} />
                  <span style={{ fontSize: '12px', color: '#0f172a' }}>Available Driver</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#94a3b8' }} />
                  <span style={{ fontSize: '12px', color: '#0f172a' }}>Busy Driver</span>
                </div>
              </div>

              <div style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'white',
                padding: '12px 16px',
                borderRadius: '10px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}>
                <div>
                  <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#059669' }}>{totalDrivers}</p>
                  <p style={{ margin: 0, fontSize: '10px', color: '#64748b', textTransform: 'uppercase' as const }}>Drivers</p>
                </div>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {showDriverCards && matchedDrivers.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div style={{
                  background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                  padding: '16px 24px',
                  borderRadius: '12px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: 'white' }}>
                      Found {matchedDrivers.length} Drivers
                    </p>
                    <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
                      Based on your route and volume requirements
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowDriverCards(false)}
                    style={{
                      padding: '8px 16px',
                      background: 'rgba(255,255,255,0.2)',
                      border: '1px solid rgba(255,255,255,0.3)',
                      borderRadius: '8px',
                      color: 'white',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Clear Results
                  </motion.button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                  {matchedDrivers.slice(0, 12).map((driver, idx) => (
                    <motion.div
                      key={driver.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleDriverSelect(driver)}
                      style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '16px',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <img
                          src={driver.photoUrl}
                          alt={driver.name}
                          style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#f1f5f9' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{driver.name}</p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                            <StatusBadge available={driver.available} />
                            <RatingStars rating={driver.rating} />
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '12px' }}>
                        <div style={{ padding: '8px', borderRadius: '8px', background: '#f8fafc' }}>
                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Vehicle</p>
                          <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#0f172a' }}>{VEHICLE_LABELS[driver.vehicleType].label}</p>
                        </div>
                        <div style={{ padding: '8px', borderRadius: '8px', background: '#f8fafc' }}>
                          <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>Capacity</p>
                          <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#0f172a' }}>{driver.capacity} tons</p>
                        </div>
                      </div>

                      <div style={{ padding: '8px', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #dcfce7', marginBottom: '12px' }}>
                        <p style={{ margin: 0, fontSize: '10px', color: '#64748b' }}>ROAD</p>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', fontWeight: '600', color: '#166534' }}>
                          {driver.route.origin} to {driver.route.destination}
                        </p>
                        <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
                          {driver.route.distance} km - {driver.pricePerKm} ETB/km
                        </p>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: '#059669',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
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
                        View Details
                      </motion.button>
                    </motion.div>
                  ))}
                </div>

                {matchedDrivers.length > 12 && (
                  <p style={{ margin: '16px 0 0', fontSize: '13px', color: '#64748b', textAlign: 'center' }}>
                    Showing 12 of {matchedDrivers.length} drivers. Use filters to narrow down results.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showModal && selectedDriver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                width: '100%',
                maxWidth: '500px',
                maxHeight: '90vh',
                background: 'white',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
              }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <img
                    src={selectedDriver.photoUrl}
                    alt={selectedDriver.name}
                    style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f1f5f9' }}
                  />
                  <div>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>{selectedDriver.name}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <StatusBadge available={selectedDriver.available} />
                      <RatingStars rating={selectedDriver.rating} />
                    </div>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '6px',
                    border: 'none',
                    background: '#f1f5f9',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} style={{ color: '#64748b' }} />
                </motion.button>
              </div>

              <div style={{ padding: '24px', overflowY: 'auto' as const, maxHeight: '55vh' }}>
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Car size={16} style={{ color: '#059669' }} />
                    Vehicle Information
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Vehicle Type</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {VEHICLE_LABELS[selectedDriver.vehicleType].label}
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Plate Number</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.vehiclePlate}
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Capacity</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.capacity} tons
                      </p>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc' }}>
                      <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Experience</p>
                      <p style={{ margin: '4px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                        {selectedDriver.experience} years
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Navigation size={16} style={{ color: '#059669' }} />
                    ROAD
                  </h4>
                  <div style={{ padding: '16px', borderRadius: '12px', background: '#f0fdf4', border: '1px solid #dcfce7' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Origin</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.origin}</p>
                      </div>
                      <ChevronRight size={20} style={{ color: '#64748b' }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b', textTransform: 'uppercase' as const }}>Destination</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#166534' }}>{selectedDriver.route.destination}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', paddingTop: '12px', borderTop: '1px solid #dcfce7' }}>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Distance</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.distance} km</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Est. Time</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedDriver.route.estimatedTime} hrs</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Price per km</p>
                        <p style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: '600', color: '#059669' }}>{selectedDriver.pricePerKm} ETB</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Phone size={16} style={{ color: '#059669' }} />
                    Contact Information
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                          background: '#059669',
                          color: 'white',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '600',
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <PhoneCall size={14} />
                        Call
                      </motion.a>
                    </div>
                    <div style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                          background: '#059669',
                          color: 'white',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '600',
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <PhoneCall size={14} />
                        Call
                      </motion.a>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '12px' }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'white',
                    color: '#64748b',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Close
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAssignJob(selectedDriver)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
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
                  Assign Job
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LogisticsManagement;
