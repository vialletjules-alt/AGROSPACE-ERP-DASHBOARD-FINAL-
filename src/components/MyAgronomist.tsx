import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, FolderOpen, Check, ChevronLeft, ChevronRight,
  Star, Phone, MessageCircle, Calendar, Users, CalendarDays, Sprout
} from 'lucide-react';

// Types & Data
import { 
  AgronomistProfile, 
  ProblemType, 
  SeverityLevel,
  ConsultationFormData
} from './agronomy/types';
import { 
  SAMPLE_AGRONOMISTS, 
  SPECIALTY_FILTERS,
  SAMPLE_CROPS 
} from './agronomy/data';

interface MyAgronomistProps {
  plots?: any[];
}

// New Agronomy Pages
import AgronomyCalendar from './agronomy/AgronomyCalendar';
import AgronomyCulture from './agronomy/AgronomyCulture';

// ==========================================
// STYLES - Agrospace Analysis Dashboard
// ==========================================

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1400px',
    margin: '0 auto',
    background: '#ffffff',
    minHeight: 'calc(100vh - 80px)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
    flexWrap: 'wrap' as const,
    gap: '16px',
  },
  headerTitle: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    color: '#1e3a5f',
  },
  headerSubtitle: {
    margin: '4px 0 0',
    color: '#64748b',
    fontSize: '14px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 20px rgba(30, 58, 95, 0.08)',
    border: '1px solid rgba(255, 255, 255, 0.8)',
    marginBottom: '20px',
  },
  glassCard: {
    background: 'rgba(30, 58, 95, 0.85)',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 8px 32px rgba(30, 58, 95, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(40px)',
    color: 'white',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #2c5282 0%, #1e3a5f 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 32px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(30, 58, 95, 0.3)',
  },
  secondaryButton: {
    background: 'white',
    color: '#1e3a5f',
    border: '2px solid #1e3a5f',
    padding: '12px 24px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
  },
  segmentedControl: {
    display: 'flex',
    background: '#f1f5f9',
    borderRadius: '10px',
    padding: '4px',
    gap: '4px',
  },
  segmentButton: (active: boolean) => ({
    padding: '10px 20px',
    border: 'none',
    background: active ? 'white' : 'transparent',
    color: active ? '#1e3a5f' : '#64748b',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: active ? '600' : '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
  }),
  badge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    outline: 'none',
    background: 'white',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    background: 'white',
    cursor: 'pointer',
  },
};

// ==========================================
// HELPER COMPONENTS
// ==========================================

const StatusIndicator: React.FC<{ status: 'online' | 'busy' | 'offline' }> = ({ status }) => {
  const colors = {
    online: '#52b788',
    busy: '#f4a261',
    offline: '#94a3b8'
  };
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: colors[status],
        boxShadow: `0 0 8px ${colors[status]}`
      }} />
      <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'capitalize' }}>
        {status === 'online' ? 'Available now' : status === 'busy' ? 'Busy' : 'Offline'}
      </span>
    </div>
  );
};

const SpecialtyBadge: React.FC<{ specialty: string }> = ({ specialty }) => {
  const colors: Record<string, { bg: string; text: string }> = {
    'Phytopathology': { bg: '#dbeafe', text: '#1d4ed8' },
    'Mycology': { bg: '#dbeafe', text: '#1d4ed8' },
    'Entomology': { bg: '#fef3c7', text: '#d97706' },
    'Integrated Pest Management': { bg: '#fef3c7', text: '#d97706' },
    'Soil Science': { bg: '#dcfce7', text: '#166534' },
    'Plant Nutrition': { bg: '#dcfce7', text: '#166534' },
    'Irrigation': { bg: '#e0e7ff', text: '#4338ca' },
    'Water Management': { bg: '#e0e7ff', text: '#4338ca' },
    'General Agronomy': { bg: '#fce7f3', text: '#be185d' },
    'Field Crops': { bg: '#fce7f3', text: '#be185d' },
  };
  
  const config = colors[specialty] || { bg: '#f1f5f9', text: '#64748b' };
  
  return (
    <span style={{
      ...styles.badge,
      background: config.bg,
      color: config.text,
    }}>
      {specialty}
    </span>
  );
};

// ==========================================
// MAIN COMPONENT
// ==========================================

interface MyAgronomistProps {
  plots?: any[];
}

export default function MyAgronomist({ plots = [] }: MyAgronomistProps) {
  // State
  const [currentView, setCurrentView] = useState<'analysis' | 'form' | 'selection' | 'confirmed' | 'calendar' | 'culture' | 'advice'>('calendar');
  const [agronomists] = useState<AgronomistProfile[]>(SAMPLE_AGRONOMISTS);
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  
  // Form state
  const [formData, setFormData] = useState<ConsultationFormData>({
    farmerId: '',
    problemTypes: [],
    symptoms: '',
    appearanceDate: null,
    severity: 'moderate',
    crop: '',
    selectedPhotos: []
  });
  
  // Selection state
  const [selectedAgronomist, setSelectedAgronomist] = useState<AgronomistProfile | null>(null);

  // Filter agronomists by specialty
  const filteredAgronomists = agronomists.filter(agronomist => {
    if (selectedSpecialty === 'all') return true;
    return agronomist.specialties.some(s => 
      s.toLowerCase().includes(selectedSpecialty.toLowerCase())
    );
  });

  // Handle problem type toggle
  const toggleProblemType = (type: ProblemType) => {
    setFormData(prev => ({
      ...prev,
      problemTypes: prev.problemTypes.includes(type)
        ? prev.problemTypes.filter(t => t !== type)
        : [...prev.problemTypes, type]
    }));
  };

  // Tab navigation for agronomy tools
  const agronomyTabs = [
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'culture', label: 'Culture', icon: Sprout },
    { id: 'analysis', label: 'Field Analysis', icon: Camera },
  ];

  const renderTabNavigation = () => (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap', background: 'white', padding: '12px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      {agronomyTabs.map(tab => {
        const isActive = currentView === tab.id || 
          (tab.id === 'analysis' && ['form', 'selection', 'confirmed'].includes(currentView));
        return (
          <button
            key={tab.id}
            onClick={() => setCurrentView(tab.id as any)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: isActive ? '#1e3a5f' : 'transparent',
              color: isActive ? 'white' : '#64748b',
              fontWeight: '500',
              fontSize: '13px',
              transition: 'all 0.2s',
            }}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  // ==========================================
  // RENDER: MAIN ANALYSIS VIEW (5.1)
  // ==========================================
  
  const renderAnalysisView = () => (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>FIELD ANALYSIS & CONSULTATION</h1>
          <p style={styles.headerSubtitle}>Capture and analyze the state of your crops</p>
        </div>
      </div>

      {/* Camera Button - Main Action */}
      <motion.div 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        style={{ 
          background: 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '16px',
          padding: '24px', 
          marginBottom: '24px', 
          textAlign: 'center', 
          cursor: 'pointer' 
        }}
        onClick={() => setCurrentView('form')}
      >
        <Camera size={48} style={{ marginBottom: '12px', color: '#1e3a5f' }} />
        <h2 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: '700', color: '#000000' }}>DIRECT CAMERA</h2>
        <p style={{ margin: 0, opacity: 0.8, fontSize: '14px', color: '#000000' }}>Activate camera to capture your images</p>
      </motion.div>
    </div>
  );

  // ==========================================
  // RENDER: CONSULTATION FORM (5.2 - Step 1)
  // ==========================================
  
  const renderConsultationForm = () => (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button 
          onClick={() => setCurrentView('analysis')}
          style={{ 
            background: 'white', border: '1px solid #e2e8f0', 
            padding: '10px', borderRadius: '10px', cursor: 'pointer' 
          }}
        >
          <ChevronLeft size={20} color="#64748b" />
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#1e3a5f' }}>New Analysis Request</h1>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>3 photos selected</p>
        </div>
      </div>

      {/* Photo Preview */}
      <div style={{ 
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', 
        marginBottom: '24px' 
      }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            aspectRatio: '1',
            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Camera size={32} color="#059669" />
          </div>
        ))}
      </div>

      {/* Form Fields */}
      <div style={styles.card}>
        {/* Farmer Selector */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            SELECT FARMER *
          </label>
          <select
            value={formData.farmerId}
            onChange={(e) => setFormData({ ...formData, farmerId: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              fontSize: '14px',
              color: '#1e3a5f',
              background: 'white'
            }}
          >
            <option value="">Select a farmer from All Plots</option>
            {plots && plots.length > 0 ? (
              plots.map((plot: any) => (
                <option key={plot.id} value={plot.id}>
                  {plot.farmerName} {plot.farmerSurname} - {plot.faydaId} - {plot.phone} - {plot.sizeHa} Ha total
                </option>
              ))
            ) : (
              <>
                <option value="PL-1024">Abebe Bekele - ETH-8829-1029-XX - +251 91 123 4567 - 2.5 Ha</option>
                <option value="PL-1011">Tigist Alemu - ETH-1102-3948-AB - +251 92 234 5678 - 5.0 Ha</option>
              </>
            )}
          </select>
        </div>

        {/* Problem Type */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            1. PROBLEM TYPE *
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(['disease', 'pest', 'soil', 'irrigation', 'nutrition', 'other'] as ProblemType[]).map(type => {
              const labels = {
                disease: 'Disease',
                pest: 'Pest',
                soil: 'Soil',
                irrigation: 'Irrigation',
                nutrition: 'Nutrition',
                other: 'Other'
              };
              const isSelected = formData.problemTypes.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => toggleProblemType(type)}
                  style={{
                    padding: '10px 16px',
                    border: isSelected ? '2px solid #1e3a5f' : '2px solid #e2e8f0',
                    background: isSelected ? '#1e3a5f' : 'white',
                    color: isSelected ? 'white' : '#64748b',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {labels[type]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Symptoms */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            2. OBSERVED SYMPTOMS *
          </label>
          <textarea
            value={formData.symptoms}
            onChange={(e) => setFormData(prev => ({ ...prev, symptoms: e.target.value }))}
            placeholder="Detailed description of symptoms..."
            rows={4}
            style={{
              ...styles.input,
              resize: 'vertical',
              minHeight: '100px'
            }}
          />
        </div>

        {/* Appearance Date */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            3. APPEARANCE DATE
          </label>
          <div style={{ position: 'relative' }}>
            <Calendar size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input 
              type="date"
              style={{ 
                ...styles.input, 
                paddingLeft: '40px',
                cursor: 'pointer'
              }} 
            />
          </div>
        </div>

        {/* Severity */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            4. SEVERITY
          </label>
          <div style={{ display: 'flex', gap: '12px' }}>
            {(['light', 'moderate', 'severe'] as SeverityLevel[]).map(severity => {
              const labels = { light: 'Light', moderate: 'Moderate', severe: 'Severe' };
              const isSelected = formData.severity === severity;
              const colors = { light: '#52b788', moderate: '#f4a261', severe: '#e76f51' };
              return (
                <button
                  key={severity}
                  onClick={() => setFormData(prev => ({ ...prev, severity }))}
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: isSelected ? `2px solid ${colors[severity]}` : '2px solid #e2e8f0',
                    background: isSelected ? colors[severity] : 'white',
                    color: isSelected ? 'white' : '#64748b',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <div style={{
                    width: '12px', height: '12px', borderRadius: '50%',
                    background: isSelected ? 'white' : colors[severity],
                    border: isSelected ? 'none' : `2px solid ${colors[severity]}`
                  }} />
                  {labels[severity]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crop */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
            5. CULTURE CONCERNÉE *
          </label>
          <select 
            value={formData.crop}
            onChange={(e) => setFormData(prev => ({ ...prev, crop: e.target.value }))}
            style={styles.select}
          >
            <option value="">Sélectionner une culture...</option>
            {SAMPLE_CROPS.map(crop => (
              <option key={crop.id} value={crop.name}>{crop.name}</option>
            ))}
          </select>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentView('selection')}
          style={{ ...styles.primaryButton, width: '100%' }}
          disabled={!formData.problemTypes.length || !formData.symptoms || !formData.crop}
        >
          Continuer vers sélection agronome
          <ChevronRight size={20} />
        </motion.button>
      </div>
    </div>
  );

  // ==========================================
  // RENDER: AGRONOMIST SELECTION (5.2 - Step 2)
  // ==========================================
  
  const renderAgronomistSelection = () => (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button 
          onClick={() => setCurrentView('form')}
          style={{ 
            background: 'white', border: '1px solid #e2e8f0', 
            padding: '10px', borderRadius: '10px', cursor: 'pointer' 
          }}
        >
          <ChevronLeft size={20} color="#64748b" />
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#1e3a5f' }}>Choisir un agronome</h1>
        </div>
      </div>

      {/* Specialty Filters */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '12px', fontSize: '14px', fontWeight: '600', color: '#1e3a5f' }}>
          FILTRER PAR SPÉCIALITÉ
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {SPECIALTY_FILTERS.map(filter => (
            <button
              key={filter.id}
              onClick={() => setSelectedSpecialty(filter.id)}
              style={{
                padding: '8px 16px',
                border: 'none',
                background: selectedSpecialty === filter.id ? '#1e3a5f' : '#f1f5f9',
                color: selectedSpecialty === filter.id ? 'white' : '#64748b',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Agronomist Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredAgronomists.map(agronomist => (
          <motion.div
            key={agronomist.id}
            whileHover={{ scale: 1.01 }}
            style={{ 
              ...styles.card, 
              cursor: 'pointer',
              border: selectedAgronomist?.id === agronomist.id ? '2px solid #1e3a5f' : '1px solid #e2e8f0'
            }}
            onClick={() => setSelectedAgronomist(agronomist)}
          >
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              {/* Avatar */}
              <div style={{
                width: '64px', height: '64px', borderRadius: '12px',
                background: `url(${agronomist.profileImage}) center/cover`,
                flexShrink: 0
              }} />
              
              {/* Info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#1e3a5f' }}>
                    {agronomist.fullName}
                  </h3>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#64748b' }}>{agronomist.title}</p>
                
                {/* Specialties */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                  {agronomist.specialties.map(specialty => (
                    <SpecialtyBadge key={specialty} specialty={specialty} />
                  ))}
                </div>
                
                {/* Stats */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#1e3a5f' }}>{agronomist.stats.rating}</span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>({agronomist.stats.totalConsultations} consultations)</span>
                  </div>
                  <StatusIndicator status={agronomist.availability.status} />
                </div>
              </div>
              
              {/* Select Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedAgronomist(agronomist);
                  setCurrentView('confirmed');
                }}
                style={{
                  padding: '10px 20px',
                  background: selectedAgronomist?.id === agronomist.id ? '#52b788' : '#1e3a5f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  alignSelf: 'center'
                }}
              >
                Sélectionner
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredAgronomists.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          <Users size={48} style={{ marginBottom: '12px', opacity: 0.5 }} />
          <p>No agronomist available for this specialty</p>
        </div>
      )}
    </div>
  );

  // ==========================================
  // RENDER: CONFIRMED CONSULTATION (5.2 - Step 3)
  // ==========================================
  
  const renderConfirmedConsultation = () => {
    if (!selectedAgronomist) return null;
    
    return (
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
          <button 
            onClick={() => setCurrentView('selection')}
            style={{ 
              background: 'white', border: '1px solid #e2e8f0', 
              padding: '10px', borderRadius: '10px', cursor: 'pointer' 
            }}
          >
            <ChevronLeft size={20} color="#64748b" />
          </button>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#1e3a5f' }}>Consultation confirmée</h1>
        </div>

        {/* Contact Card */}
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ ...styles.glassCard, marginBottom: '24px', textAlign: 'center' }}
        >
          <div style={{ 
            width: '80px', height: '80px', borderRadius: '50%', 
            background: `url(${selectedAgronomist.profileImage}) center/cover`,
            margin: '0 auto 16px',
            border: '3px solid white'
          }} />
          
          <h2 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: '700' }}>CONTACT DÉBLOQUÉ</h2>
          <p style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: '600' }}>{selectedAgronomist.fullName}</p>
          
          <p style={{ margin: '0 0 24px', fontSize: '24px', fontWeight: '700', letterSpacing: '2px' }}>
            {selectedAgronomist.contact.phone}
          </p>
          
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{
              padding: '12px 24px', background: '#52b788', color: 'white',
              border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <Phone size={16} /> Appeler maintenant
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{
              padding: '12px 24px', background: '#25D366', color: 'white',
              border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <MessageCircle size={16} /> WhatsApp
            </motion.button>
          </div>
        </motion.div>

        {/* Consultation Summary */}
        <div style={styles.card}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '600', color: '#1e3a5f' }}>
            📎 Votre dossier :
          </h3>
          
          <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <Camera size={20} color="#64748b" />
              <span style={{ fontSize: '14px', color: '#1e3a5f' }}>3 photos</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <FolderOpen size={20} color="#64748b" />
              <span style={{ fontSize: '14px', color: '#1e3a5f' }}>
                Problème : {formData.problemTypes.join(', ')} ({formData.crop})
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <MessageCircle size={20} color="#64748b" style={{ marginTop: '2px' }} />
              <span style={{ fontSize: '14px', color: '#1e3a5f' }}>
                Symptoms: {formData.symptoms}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{ ...styles.secondaryButton, flex: 1, justifyContent: 'center' }}
          >
            <FolderOpen size={16} />
            Voir l'historique des échanges
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{ ...styles.primaryButton, flex: 1, justifyContent: 'center', background: '#52b788' }}
          >
            <Check size={16} />
            Marquer comme résolu
          </motion.button>
        </div>

        {/* Back to Analysis */}
        <button 
          onClick={() => {
            setCurrentView('analysis');
            setSelectedAgronomist(null);
            setFormData({
              farmerId: '',
              problemTypes: [],
              symptoms: '',
              appearanceDate: null,
              severity: 'moderate',
              crop: '',
              selectedPhotos: []
            });
          }}
          style={{
            width: '100%',
            marginTop: '16px',
            padding: '14px',
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          ← Retour à l'analyse
        </button>
      </div>
    );
  };

  // ==========================================
  // MAIN RENDER
  // ==========================================
  
  return (
    <div style={styles.container}>
      {/* Tab Navigation */}
      {renderTabNavigation()}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentView === 'analysis' && renderAnalysisView()}
          {currentView === 'form' && renderConsultationForm()}
          {currentView === 'selection' && renderAgronomistSelection()}
          {currentView === 'confirmed' && renderConfirmedConsultation()}
          {currentView === 'calendar' && <AgronomyCalendar plots={plots} />}
          {currentView === 'culture' && <AgronomyCulture />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
