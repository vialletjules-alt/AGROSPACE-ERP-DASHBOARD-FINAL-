import React, { useState, useRef, useEffect } from 'react';
import { 
  User, Mail, Phone, Building, Globe, Lock, Bell, Camera, 
  Save, LogOut, Upload, X, Eye, EyeOff, Loader, CheckCircle, 
  AlertCircle, ChevronLeft, ChevronRight, Download, History, Send
} from 'lucide-react';

interface MyProfileProps {
  onLogout: () => void;
}

interface ProfileHistory {
  timestamp: Date;
  changes: Record<string, { from: any; to: any }>;
}

const MyProfile: React.FC<MyProfileProps> = ({ onLogout }) => {
  // États existants
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Nouveaux états pour améliorations
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraPermission, setCameraPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [showEmail, setShowEmail] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [originalProfile, setOriginalProfile] = useState(null);
  const [profileHistory, setProfileHistory] = useState<ProfileHistory[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [toastTimeout, setToastTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    department: 'general',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const departments = [
    { id: 'general', name: 'General Inquiry', email: 'info@agrospace.et' },
    { id: 'technical', name: 'Technical Support', email: 'support@agrospace.et' },
    { id: 'sales', name: 'Sales', email: 'sales@agrospace.et' },
    { id: 'partnerships', name: 'Partnerships', email: 'partners@agrospace.et' },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 3000);
    setContactForm({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      department: 'general',
    });
  };

  // États existants pour les données
  const [profile, setProfile] = useState({
    name: 'John Farmer',
    email: 'john.farmer@agrospace.com',
    phone: '+251 912 345 678',
    organization: 'Agrospace Farm Co.',
    language: 'en',
  });


  // Sauvegarder l'état original au montage
  useEffect(() => {
    setOriginalProfile(profile);
    loadProfileHistory();
    checkCameraPermissions();
  }, []);

  // Gestionnaire de toast automatique
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    if (toastTimeout) clearTimeout(toastTimeout);
    setShowToast({ message, type });
    const timeout = setTimeout(() => setShowToast(null), 5000);
    setToastTimeout(timeout);
  };

  // Vérification des permissions caméra
  const checkCameraPermissions = async () => {
    try {
      if (!navigator.permissions) {
        setCameraPermission('prompt');
        return;
      }
      const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
      setCameraPermission(result.state as 'granted' | 'denied' | 'prompt');
      
      result.addEventListener('change', () => {
        setCameraPermission(result.state as 'granted' | 'denied' | 'prompt');
      });
    } catch {
      setCameraPermission('prompt');
    }
  };

  // Validation email
  const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Validation téléphone (format international simple)
  const validatePhone = (phone: string): boolean => {
    const re = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
    return re.test(phone);
  };

  // Validation nom
  const validateName = (name: string): boolean => {
    return name.trim().length >= 2;
  };

  // Validation en temps réel
  const validateField = (field: string, value: string): string | null => {
    switch (field) {
      case 'email':
        return validateEmail(value) ? null : 'Format d\'email invalide';
      case 'phone':
        return validatePhone(value) ? null : 'Format de téléphone invalide';
      case 'name':
        return validateName(value) ? null : 'Le nom doit contenir au moins 2 caractères';
      default:
        return null;
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setProfile({ ...profile, [field]: value });
    const error = validateField(field, value);
    setValidationErrors(prev => ({
      ...prev,
      [field]: error || ''
    }));
  };

  // Calcul des changements
  const calculateChanges = (original: any, current: any) => {
    const changes: Record<string, { from: any; to: any }> = {};
    Object.keys(current).forEach(key => {
      if (original && original[key] !== current[key]) {
        changes[key] = { from: original[key], to: current[key] };
      }
    });
    return changes;
  };

  // Sauvegarde améliorée
  const handleSave = async () => {
    // Validation finale
    const errors: Record<string, string> = {};
    if (!validateEmail(profile.email)) errors.email = 'Email invalide';
    if (!validatePhone(profile.phone)) errors.phone = 'Téléphone invalide';
    if (!validateName(profile.name)) errors.name = 'Nom invalide';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      showNotification('Please fix the errors', 'error');
      return;
    }

    setIsSaving(true);
    
    try {
      // Save to history
      const changes = calculateChanges(originalProfile, profile);
      if (Object.keys(changes).length > 0) {
        const historyEntry = {
          timestamp: new Date(),
          changes,
        };
        setProfileHistory(prev => [historyEntry, ...prev].slice(0, 10));
        localStorage.setItem('profileHistory', JSON.stringify(profileHistory));
      }

      setOriginalProfile(profile);
      setIsEditing(false);
      showNotification('Profile updated successfully', 'success');
    } catch (error) {
      showNotification('Erreur lors de la sauvegarde', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Load history
  const loadProfileHistory = () => {
    const saved = localStorage.getItem('profileHistory');
    if (saved) {
      try {
        setProfileHistory(JSON.parse(saved));
      } catch {
        // Ignorer les erreurs de parsing
      }
    }
  };

  // Export des données
  const exportProfileData = () => {
    const data = {
      profile,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `profile-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Data exported successfully', 'success');
  };

  // Caméra améliorée
  const startCamera = async () => {
    if (cameraPermission === 'denied') {
      showNotification('Accès caméra refusé. Vérifiez vos paramètres.', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowCamera(true);
        setCameraError(null);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setCameraError('Impossible d\'accéder à la caméra');
      showNotification('Erreur d\'accès à la caméra', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Improved photo capture
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        // Meilleure qualité
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const photoData = canvasRef.current.toDataURL('image/jpeg', 0.9);
        setProfilePhoto(photoData);
        stopCamera();
        showNotification('Photo captured successfully', 'success');
      }
    }
  };

  // Arrêt caméra amélioré
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
    setCameraError(null);
  };

  // Photo upload handling
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove photo with confirmation
  const handleRemovePhoto = () => {
    setShowDeleteConfirm(true);
  };

  const confirmRemovePhoto = () => {
    setProfilePhoto(null);
    setShowDeleteConfirm(false);
    showNotification('Photo deleted', 'info');
  };

  // Masquage email
  const maskEmail = (email: string) => {
    const [local, domain] = email.split('@');
    if (!domain) return email;
    const maskedLocal = local.charAt(0) + '*'.repeat(local.length - 2) + local.charAt(local.length - 1);
    return `${maskedLocal}@${domain}`;
  };

  // Masquage téléphone
  const maskPhone = (phone: string) => {
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto relative">
      {/* Toast Notification */}
      {showToast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg transform transition-all duration-300 animate-slideIn ${
          showToast.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
          showToast.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
          'bg-blue-50 text-blue-800 border border-blue-200'
        }`}>
          {showToast.type === 'success' && <CheckCircle className="w-5 h-5" />}
          {showToast.type === 'error' && <AlertCircle className="w-5 h-5" />}
          <span>{showToast.message}</span>
          <button 
            onClick={() => setShowToast(null)}
            className="ml-4 hover:opacity-70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal Confirmation Suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full animate-fadeIn">
            <h3 className="text-lg font-semibold mb-3">Confirm Deletion</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to delete your profile photo?</p>
            <div className="flex gap-3">
              <button
                onClick={confirmRemovePhoto}
                className="flex-1 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
          <p className="text-gray-500">Gérez vos paramètres et préférences</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Profile Card */}
        <div className="w-full md:w-72">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            {/* Avatar avec améliorations */}
            <div className="relative inline-block mb-4">
              {profilePhoto ? (
                <div className="relative group">
                  <img 
                    src={profilePhoto} 
                    alt="Profile" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={handleRemovePhoto}
                      className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                      aria-label="Delete photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 bg-linear-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
                  <User className="w-12 h-12 text-white" />
                </div>
              )}
              
              {/* Bouton caméra avec état */}
              <button 
                onClick={startCamera}
                disabled={isLoading}
                className={`absolute bottom-0 right-0 w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center text-white transition-colors ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700'
                }`}
                title="Take a photo or upload"
                aria-label="Change profile photo"
              >
                {isLoading ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                aria-label="Upload a photo"
              />
            </div>
            
            <h2 className="text-xl font-semibold text-gray-900">{profile.name}</h2>
            <p className="text-gray-500 text-sm mb-2">{profile.organization}</p>
            
            {/* Badge de statut */}
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs mb-4">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Compte actif
            </div>

            {/* Boutons d'action supplémentaires */}
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 mb-2 text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <History className="w-4 h-4" />
              Historique
            </button>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>

          {/* History Panel */}
          {showHistory && (
            <div className="mt-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 animate-slideDown">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <History className="w-4 h-4" />
                Dernières modifications
              </h3>
              {profileHistory.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-auto">
                  {profileHistory.map((entry, index) => (
                    <div key={index} className="text-xs p-2 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">
                        {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString()}
                      </p>
                      <p className="text-gray-700 mt-1">
                        {Object.keys(entry.changes).map(key => (
                          <span key={key} className="block">
                            {key}: {entry.changes[key].from} → {entry.changes[key].to}
                          </span>
                        ))}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Aucune modification récente</p>
              )}
            </div>
          )}

          {/* Modal Caméra Amélioré */}
          {showCamera && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-4 w-full max-w-md animate-scaleIn">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Take a photo</h3>
                  <button 
                    onClick={stopCamera} 
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                {cameraError ? (
                  <div className="text-center py-8">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                    <p className="text-red-600 mb-4">{cameraError}</p>
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700"
                    >
                      Réessayer
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative mb-4">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        className="w-full rounded-lg bg-gray-900"
                        style={{ minHeight: '300px', objectFit: 'cover' }}
                      />
                      {/* Indicateur d'enregistrement */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/50 text-white px-2 py-1 rounded-full text-xs">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        EN DIRECT
                      </div>
                    </div>
                    
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {/* Instructions pour mobile */}
                    <p className="text-sm text-gray-500 text-center mb-4 md:hidden">
                      Tournez votre appareil pour une meilleure prise de vue
                    </p>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={capturePhoto}
                        className="flex-1 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Camera className="w-4 h-4" />
                        Capturer
                      </button>
                      <button
                        onClick={() => {
                          stopCamera();
                          fileInputRef.current?.click();
                        }}
                        className="flex-1 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Upload
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings avec améliorations */}
        <div className="flex-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Tabs avec indicateurs */}
            <div className="flex border-b border-gray-100" role="tablist">
              <button
                onClick={() => setActiveTab('profile')}
                role="tab"
                aria-selected={activeTab === 'profile'}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-300 relative ${
                  activeTab === 'profile'
                    ? 'text-green-600 bg-green-50'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Profil
                {activeTab === 'profile' && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-green-600 animate-slideIn" />
                )}
              </button>
              <button
                onClick={() => setActiveTab('security')}
                role="tab"
                aria-selected={activeTab === 'security'}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-300 relative ${
                  activeTab === 'security'
                    ? 'text-green-600 bg-green-50'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Sécurité
                {activeTab === 'security' && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-green-600 animate-slideIn" />
                )}
              </button>
            </div>

            <div className="p-4 md:p-6">
              {activeTab === 'profile' && (
                <div 
                  className="space-y-4 transition-opacity duration-300"
                  role="tabpanel"
                >
                  {/* Nom */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Nom complet
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="name"
                        type="text"
                        value={profile.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        disabled={!isEditing}
                        className={`w-full pl-11 pr-4 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:text-gray-600 transition-colors ${
                          validationErrors.name ? 'border-red-500' : 'border-gray-200'
                        }`}
                        aria-invalid={!!validationErrors.name}
                        aria-describedby={validationErrors.name ? 'name-error' : undefined}
                      />
                    </div>
                    {validationErrors.name && (
                      <p id="name-error" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {validationErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email avec masquage */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="email"
                        type="email"
                        value={!isEditing && !showEmail ? maskEmail(profile.email) : profile.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        disabled={!isEditing}
                        className={`w-full pl-11 pr-12 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:text-gray-600 transition-colors ${
                          validationErrors.email ? 'border-red-500' : 'border-gray-200'
                        }`}
                        aria-invalid={!!validationErrors.email}
                      />
                      {!isEditing && (
                        <button
                          onClick={() => setShowEmail(!showEmail)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          aria-label={showEmail ? "Hide email" : "Show email"}
                        >
                          {showEmail ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                    {validationErrors.email && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {validationErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Téléphone avec masquage */}
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Téléphone
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="phone"
                        type="tel"
                        value={!isEditing && !showEmail ? maskPhone(profile.phone) : profile.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        disabled={!isEditing}
                        className={`w-full pl-11 pr-12 py-3 bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:text-gray-600 transition-colors ${
                          validationErrors.phone ? 'border-red-500' : 'border-gray-200'
                        }`}
                        aria-invalid={!!validationErrors.phone}
                      />
                    </div>
                    {validationErrors.phone && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {validationErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Organisation */}
                  <div>
                    <label htmlFor="organization" className="block text-sm font-medium text-gray-700 mb-2">
                      Organisation / Ferme
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="organization"
                        type="text"
                        value={profile.organization}
                        onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
                        disabled={!isEditing}
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:text-gray-600"
                      />
                    </div>
                  </div>

                  {/* Langue */}
                  <div>
                    <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-2">
                      Langue
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        id="language"
                        value={profile.language}
                        onChange={(e) => setProfile({ ...profile, language: e.target.value })}
                        disabled={!isEditing}
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:text-gray-600 appearance-none cursor-pointer"
                      >
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="es">Español</option>
                        <option value="pt">Português</option>
                        <option value="de">Deutsch</option>
                        <option value="it">Italiano</option>
                        <option value="om">Afaan Oromo</option>
                      </select>
                    </div>
                  </div>

                  {/* Bouton Sauvegarde avec état */}
                  <div className="pt-4">
                    {isEditing ? (
                      <button
                        onClick={handleSave}
                        disabled={isSaving || Object.values(validationErrors).some(error => error)}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl transition-colors ${
                          isSaving || Object.values(validationErrors).some(error => error)
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-green-700'
                        }`}
                      >
                        {isSaving ? (
                          <>
                            <Loader className="w-4 h-4 animate-spin" />
                            Sauvegarde...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            Sauvegarder
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="w-full px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-4 transition-opacity duration-300" role="tabpanel">
                  <h3 className="font-semibold text-gray-900 mb-4">Changer le mot de passe</h3>
                  
                  <div>
                    <label htmlFor="current-password" className="block text-sm font-medium text-gray-700 mb-2">
                      Mot de passe actuel
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="current-password"
                        type="password"
                        placeholder="Entrez votre mot de passe actuel"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-2">
                      Nouveau mot de passe
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="new-password"
                        type="password"
                        placeholder="Entrez votre nouveau mot de passe"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum 8 caractères, avec une majuscule, un chiffre et un caractère spécial
                    </p>
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirmez votre nouveau mot de passe"
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>

                  <button 
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                    onClick={() => showNotification('Mot de passe mis à jour', 'success')}
                  >
                    Mettre à jour le mot de passe
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Styles pour animations */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>

      {/* Contact Form Section */}
      <div className="mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Send us a message</h2>
          {contactSubmitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Message envoyé!</h3>
              <p className="text-gray-500">Nous vous répondrons dès que possible.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                    placeholder="Votre nom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                    placeholder="votre@email.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                    placeholder="+251 91 234 5678"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Département</label>
                  <select
                    value={contactForm.department}
                    onChange={(e) => setContactForm({ ...contactForm, department: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                  >
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sujet</label>
                <input
                  type="text"
                  required
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                  placeholder="Comment pouvons-nous vous aider?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500"
                  placeholder="Ditessez-nous en plus sur votre demande..."
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700"
              >
                <Send className="w-4 h-4" />
                Send message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyProfile;