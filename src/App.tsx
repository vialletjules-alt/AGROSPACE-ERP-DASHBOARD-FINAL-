import React, { useState, useEffect } from 'react';
import { 
  Wallet, Map, CloudSun, Truck, FileText, 
  TrendingUp, Contact as ContactIcon, UserCheck, Sprout, Menu, X, Leaf, User, Globe, MapPin, ShoppingCart
} from 'lucide-react';

import { Lang, TRANSLATIONS } from './components/translations';

import MyPlotManager, { Plot } from './components/Myplotmanager';
import FinanceManagement from './components/FinanceManagement';
import MyAgronomist from './components/agronomy/Agronomy';
import WeatherDashboard from './components/WeatherDashboard';
import LogisticsManagement from './components/LogisticsManagement';
import ResourcesDocuments from './components/ResourcesDocuments';
import BusinessNews from './components/BusinessNews';
import Contact from './components/Contact';
import Login from './components/Login';
import GeofencingPage from './components/geofencing/GeofencingPage';
import MyProfile from './components/MyProfile';
import MarketTest from './components/Market/MarketTest';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  component: React.ReactNode;
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activePage, setActivePage] = useState('plots');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [currentLang, setCurrentLang] = useState<Lang>('en');
  const [plots, setPlots] = useState<Plot[]>([
    { 
      id: 'PL-001', 
      farmerName: 'Alemu', 
      farmerSurname: 'Kebede', 
      phone: '+251912345678', 
      faydaId: 'F001', 
      sizeHa: 2.5, 
      elevation: 1800, 
      slope: 'Gentle', 
      soilType: 'Loam', 
      locationName: 'Oromia Zone A', 
      coordinates: { lat: 9.145, lng: 40.489 }, 
      boundaryPath: '', 
      polygonCoords: [[9.145, 40.489], [9.147, 40.489], [9.147, 40.492], [9.145, 40.492]],
      crop: 'Teff', 
      variety: 'Magna', 
      plantDate: '2024-06-01', 
      harvestDateEst: '2024-11-15', 
      status: 'In Culture', 
      healthScore: 85, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 5000, laborCosts: 3000, machineryCosts: 2000, otherCosts: 1000, projectedYield: 2500, marketPrice: 80 } 
    },
    { 
      id: 'PL-002', 
      farmerName: 'Tadesse', 
      farmerSurname: 'Bekele', 
      phone: '+251923456789', 
      faydaId: 'F002', 
      sizeHa: 5.0, 
      elevation: 1500, 
      slope: 'Flat', 
      soilType: 'Clay', 
      locationName: 'SNNPR Zone B', 
      coordinates: { lat: 9.0, lng: 40.5 }, 
      boundaryPath: '', 
      polygonCoords: [[9.0, 40.5], [9.004, 40.5], [9.004, 40.506], [9.0, 40.506]],
      crop: 'Maize', 
      variety: 'BH-540', 
      plantDate: '2024-04-15', 
      harvestDateEst: '2024-09-30', 
      status: 'In Culture', 
      healthScore: 90, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 8000, laborCosts: 5000, machineryCosts: 3000, otherCosts: 1500, projectedYield: 7500, marketPrice: 35 } 
    },
    { 
      id: 'PL-003', 
      farmerName: 'Mohammed', 
      farmerSurname: 'Ali', 
      phone: '+251934567890', 
      faydaId: 'F003', 
      sizeHa: 3.5, 
      elevation: 2000, 
      slope: 'Moderate', 
      soilType: 'Volcanic', 
      locationName: 'Oromia Zone C', 
      coordinates: { lat: 9.2, lng: 40.6 }, 
      boundaryPath: '', 
      polygonCoords: [[9.2, 40.6], [9.203, 40.6], [9.203, 40.604], [9.2, 40.604]],
      crop: 'Coffee', 
      variety: 'Arabica', 
      plantDate: '2024-03-01', 
      harvestDateEst: '2024-10-15', 
      status: 'In Culture', 
      healthScore: 88, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 6000, laborCosts: 4000, machineryCosts: 1000, otherCosts: 2000, projectedYield: 1500, marketPrice: 120 } 
    },
    { 
      id: 'PL-004', 
      farmerName: 'Sara', 
      farmerSurname: 'Lemma', 
      phone: '+251945678901', 
      faydaId: 'F004', 
      sizeHa: 1.5, 
      elevation: 2200, 
      slope: 'Steep', 
      soilType: 'Loam', 
      locationName: 'Amhara Zone D', 
      coordinates: { lat: 11.5, lng: 39.8 }, 
      boundaryPath: '', 
      polygonCoords: [[11.5, 39.8], [11.502, 39.8], [11.502, 39.803], [11.5, 39.803]],
      crop: 'Wheat', 
      variety: 'Durum', 
      plantDate: '2024-05-01', 
      harvestDateEst: '2024-10-01', 
      status: 'Preparation', 
      healthScore: 80, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 3000, laborCosts: 2000, machineryCosts: 1500, otherCosts: 500, projectedYield: 1800, marketPrice: 45 } 
    },
    { 
      id: 'PL-005', 
      farmerName: 'Kebede', 
      farmerSurname: 'Tadesse', 
      phone: '+251956789012', 
      faydaId: 'F005', 
      sizeHa: 4.0, 
      elevation: 1200, 
      slope: 'Gentle', 
      soilType: 'Sandy', 
      locationName: 'Afar Zone E', 
      coordinates: { lat: 9.5, lng: 40.8 }, 
      boundaryPath: '', 
      polygonCoords: [[9.5, 40.8], [9.503, 40.8], [9.503, 40.805], [9.5, 40.805]],
      crop: 'Sorghum', 
      variety: 'Red', 
      plantDate: '2024-06-15', 
      harvestDateEst: '2024-11-30', 
      status: 'In Culture', 
      healthScore: 82, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 2500, laborCosts: 1500, machineryCosts: 1000, otherCosts: 500, projectedYield: 4000, marketPrice: 25 } 
    },
    { 
      id: 'PL-006', 
      farmerName: 'Fatima', 
      farmerSurname: 'Hussein', 
      phone: '+251967890123', 
      faydaId: 'F006', 
      sizeHa: 2.0, 
      elevation: 1700, 
      slope: 'Flat', 
      soilType: 'Clay', 
      locationName: 'SNNPR Zone F', 
      coordinates: { lat: 8.8, lng: 40.3 }, 
      boundaryPath: '', 
      polygonCoords: [[8.8, 40.3], [8.802, 40.3], [8.802, 40.303], [8.8, 40.303]],
      crop: 'Teff', 
      variety: 'Red', 
      plantDate: '2024-07-01', 
      harvestDateEst: '2024-12-15', 
      status: 'In Culture', 
      healthScore: 87, 
      membershipStatus: 'Active', 
      objective: 'Production', 
      activities: [], 
      photoUrl: '', 
      financials: { inputCosts: 4000, laborCosts: 2500, machineryCosts: 1500, otherCosts: 1000, projectedYield: 2000, marketPrice: 85 } 
    },
  ]);
  const [logo, setLogo] = useState<string>('/default-logo.png');

  // Check for custom logo on mount
  useEffect(() => {
    const checkCustomLogo = async () => {
      // Try different logo formats in sidebar-logo folder
      const logoFormats = ['logo.png', 'logo.jpg', 'logo.svg', 'logo.jpeg'];

      for (const logoFile of logoFormats) {
        try {
          const response = await fetch(`/assets/sidebar-logo/${logoFile}`);
          if (response.ok) {
            setLogo(`/assets/sidebar-logo/${logoFile}`);
            break;
          }
        } catch (e) {
          console.log('Logo not found:', logoFile);
        }
      }
    };

    checkCustomLogo();
  }, []);

  // Handler to add a new plot
  const handleAddPlot = (plot: Plot) => {
    setPlots(prevPlots => [...prevPlots, plot]);
  };

  // Handler to delete a plot
  const handleDeletePlot = (id: string) => {
    setPlots(prevPlots => prevPlots.filter(p => p.id !== id));
  };

  // Handler to update a plot
  const handleUpdatePlot = (updatedPlot: Plot) => {
    setPlots(prevPlots => prevPlots.map(p => p.id === updatedPlot.id ? updatedPlot : p));
  };

  // Menu items defined inside App function to access state
  const t = TRANSLATIONS[currentLang];
  const menuItems: MenuItem[] = [
    { id: 'plots', label: t.plot || 'Plots', icon: Map, component: <MyPlotManager plots={plots} onPlotAdd={handleAddPlot} onPlotDelete={handleDeletePlot} onPlotUpdate={handleUpdatePlot} /> },
    { id: 'geofencing', label: t.geofencing || 'Geofencing', icon: MapPin, component: <GeofencingPage /> },
    { id: 'weather', label: t.weather || 'Weather', icon: CloudSun, component: <WeatherDashboard /> },
    { id: 'agronomy', label: t.agronomist || 'Agronomist', icon: Sprout, component: <MyAgronomist /> },
    { id: 'finance', label: t.finance || 'Finance', icon: Wallet, component: <FinanceManagement /> },
    { id: 'documents', label: t.docs || 'Documents', icon: FileText, component: <ResourcesDocuments /> },
    { id: 'market', label: t.market || 'Market', icon: ShoppingCart, component: <MarketTest /> },
    { id: 'logistics', label: t.logistics || 'Logistics', icon: Truck, component: <LogisticsManagement /> },
    { id: 'business', label: t.biz || 'Business', icon: TrendingUp, component: <BusinessNews /> },
    { id: 'contacts', label: t.contact || 'Contact', icon: ContactIcon, component: <Contact /> },
    { id: 'profile', label: t.profile || 'My Profile', icon: User, component: <MyProfile onLogout={() => setIsLoggedIn(false)} /> },
  ];

  const allItems = menuItems;
  const currentItem = menuItems.find(item => item.id === activePage);

  // Function to change the logo
  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {!isLoggedIn ? (
        <Login onLogin={() => setIsLoggedIn(true)} />
      ) : (
        <div className="flex min-h-screen bg-gray-50">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden fixed top-3 left-3 z-999 p-2 bg-slate-800 text-white rounded-lg"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Sidebar with Glassmorphism */}
          <aside 
            className={`
              fixed inset-y-0 left-0 z-1000
              flex flex-col
              transform transition-all duration-300 ease-in-out
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
              md:translate-x-0
              ${sidebarExpanded ? 'w-64' : 'w-16'}
              backdrop-blur-md bg-white/70 border-r border-white/20 shadow-lg
              rounded-r-2xl
              h-full
              overflow-y-auto
            `}
            onMouseEnter={() => setSidebarExpanded(true)}
            onMouseLeave={() => setSidebarExpanded(false)}
            style={{ backdropFilter: 'blur(5px)' }}
          >
            {/* Logo with upload option - Rond */}
            <div className="h-14 flex items-center px-3 border-b border-white/20 relative group">
              <div className="relative flex items-center">
                {logo ? (
                  <img 
                    src={logo} 
                    alt="Logo" 
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 bg-gray-900 rounded-full flex items-center justify-center">
                    <Sprout className="w-6 h-6 text-white" />
                  </div>
                )}
                {sidebarExpanded && (
                  <>
                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleLogoChange}
                      />
                      <span className="text-xs text-white">Changer</span>
                    </label>
                  </>
                )}
              </div>
              {sidebarExpanded && (
                <div className="ml-3">
                  <span className="block text-base font-bold text-gray-900 whitespace-nowrap">AGROSPACE</span>
                  <span className="block text-[10px] font-bold text-green-600 tracking-widest">ERP&DASHBOARD</span>
                </div>
              )}
            </div>

            {/* Menu Items - Uniquement des icônes en mode replié */}
            <nav className="flex-1 py-3 overflow-hidden">
              {allItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActivePage(item.id); setSidebarOpen(false); }}
                  className={`
                    w-full h-11 flex items-center px-3 transition-all duration-200
                    ${activePage === item.id 
                      ? 'bg-white/50 text-gray-900' 
                      : 'text-gray-600 hover:bg-white/30 hover:text-gray-900'}
                    ${sidebarExpanded ? 'justify-start' : 'justify-center'}
                  `}
                  title={item.label}
                >
                  <item.icon className="w-5 h-5 min-w-5 text-gray-800" />
                  {sidebarExpanded && (
                    <span className="ml-3 text-sm font-medium whitespace-nowrap opacity-100 transition-opacity duration-200">
                      {item.label}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {/* My Profile and Language Selector at the bottom */}
            <div className="border-t border-white/20">
              {/* Language Selector - Uniquement icône en mode replié */}
              <div className="h-11 flex items-center px-3">
                {sidebarExpanded ? (
                  <div className="flex items-center w-full">
                    <Globe className="w-5 h-5 text-gray-600 mr-3 shrink-0" />
                    <select 
                      value={currentLang}
                      onChange={(e) => setCurrentLang(e.target.value as Lang)}
                      className="flex-1 px-2 py-1 text-sm bg-white/50 border border-white/30 rounded text-gray-700 cursor-pointer backdrop-blur-sm"
                    >
                      <option value="en">English</option>
                      <option value="am">አማርኛ</option>
                      <option value="fr">Français</option>
                    </select>
                  </div>
                ) : (
                  <button 
                    onClick={() => setCurrentLang(currentLang === 'en' ? 'am' : currentLang === 'am' ? 'fr' : 'en')}
                    className="w-full h-11 flex items-center justify-center hover:bg-white/30 rounded-lg transition-colors"
                    title="Change Language"
                  >
                    <Globe className="w-5 h-5 text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* Pas de bande grise - juste un espace vide en bas */}
          </aside>

          {/* Main content */}
          <main 
            className="flex-1 min-h-screen bg-gray-50 p-4 ml-16 md:ml-16 transition-all duration-300"
          >
            <div className="bg-white rounded-2xl shadow-sm p-6 min-h-[calc(100vh-2rem)]">
              <h1 className="text-3xl font-bold text-gray-900 mb-6">{currentItem?.label}</h1>
              <div className="space-y-4">
                {currentItem?.component}
              </div>
            </div>
          </main>

          {/* Mobile Overlay */}
          {sidebarOpen && (
            <div 
              className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </div>
      )}
    </>
  );
}

export default App;