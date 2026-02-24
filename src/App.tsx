import React, { useState } from 'react';
import { 
  Wallet, Map, CloudSun, Truck, FileText, 
  TrendingUp, Contact as ContactIcon, UserCheck, Sprout, Menu, X, Leaf, User, Globe, MapPin
} from 'lucide-react';

import { Lang, TRANSLATIONS } from './components/translations';

import MyPlotManager, { Plot } from './components/Myplotmanager';
import FinanceManagement from './components/FinanceManagement';
import MyAgronomist from './components/MyAgronomist';
import WeatherDashboard from './components/WeatherDashboard';
import LogisticsManagement from './components/LogisticsManagement';
import ResourcesDocuments from './components/ResourcesDocuments';
import BusinessNews from './components/BusinessNews';
import Contact from './components/Contact';
import GeofencingPage from './components/geofencing/GeofencingPage';
import Login from './components/Login';
import MyProfile from './components/MyProfile';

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
  const [plots, setPlots] = useState<Plot[]>([]);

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
  const menuItems: MenuItem[] = [
    { id: 'plots', label: 'My Plot Management', icon: Map, component: <MyPlotManager plots={plots} onPlotAdd={handleAddPlot} onPlotDelete={handleDeletePlot} onPlotUpdate={handleUpdatePlot} /> },
    { id: 'geo', label: 'Geofencing', icon: MapPin, component: <GeofencingPage /> },
    { id: 'agronomist', label: 'Agronomist', icon: UserCheck, component: <MyAgronomist /> },
    { id: 'finance', label: 'Finance', icon: Wallet, component: <FinanceManagement /> },
    { id: 'weather', label: 'Weather', icon: CloudSun, component: <WeatherDashboard /> },
    { id: 'logistics', label: 'Logistics', icon: Truck, component: <LogisticsManagement /> },
    { id: 'docs', label: 'Documents', icon: FileText, component: <ResourcesDocuments /> },
    { id: 'business', label: 'Business', icon: TrendingUp, component: <BusinessNews /> },
    { id: 'contact', label: 'Contact', icon: ContactIcon, component: <Contact /> },
  ];

  const t = TRANSLATIONS[currentLang];

  // Add profile component with access to setIsLoggedIn
  const profileItem: MenuItem = { 
    id: 'profile', 
    label: 'My Profile', 
    icon: User, 
    component: <MyProfile onLogout={() => setIsLoggedIn(false)} /> 
  };

  const allItems = [...menuItems, profileItem];
  const currentItem = allItems.find(item => item.id === activePage);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {isLoggedIn && (
        <>
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden fixed top-3 left-3 z-50 p-2 bg-slate-800 text-white rounded-lg"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Auto-Expansible Sidebar - White background with black icons */}
          <aside 
            className={`
              fixed md:static inset-y-0 left-0 z-40 
              bg-white text-gray-900 flex flex-col
              transform transition-all duration-300 ease-in-out
              ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
              ${sidebarExpanded ? 'w-64' : 'w-16'}
            `}
            onMouseEnter={() => setSidebarExpanded(true)}
            onMouseLeave={() => setSidebarExpanded(false)}
          >
        {/* Logo */}
        <div className="h-14 flex items-center justify-center border-b border-gray-100">
          <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          {sidebarExpanded && (
            <span className="ml-3 font-bold text-gray-900 whitespace-nowrap">Agrospace</span>
          )}
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-4 overflow-hidden">
          {allItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActivePage(item.id); setSidebarOpen(false); }}
              className={`
                w-full h-12 flex items-center justify-center md:justify-start md:px-4 transition-all duration-200
                ${activePage === item.id 
                  ? 'bg-gray-100 text-gray-900' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
                ${sidebarExpanded ? 'justify-start' : 'justify-center'}
              `}
              title={item.label}
            >
              <item.icon className="w-5 h-5 min-w-5 text-gray-900" />
              {sidebarExpanded && (
                <span className="ml-3 text-sm font-medium whitespace-nowrap opacity-100 transition-opacity duration-200">
                  {item.label}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Language Selector */}
        <div className="h-14 flex items-center justify-center border-t border-gray-100">
          {sidebarExpanded ? (
            <select 
              value={currentLang}
              onChange={(e) => setCurrentLang(e.target.value as Lang)}
              className="w-40 px-2 py-1 text-xs bg-gray-100 border-none rounded text-gray-700 cursor-pointer"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
              <option value="fr">Français</option>
            </select>
          ) : (
            <button 
              onClick={() => setCurrentLang(currentLang === 'en' ? 'am' : currentLang === 'am' ? 'fr' : 'en')}
              className="p-2 hover:bg-gray-100 rounded-lg"
              title="Change Language"
            >
              <Globe className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>

        {/* User - Removed AA avatar as requested */}
        <div className="h-14 flex items-center justify-center border-t border-gray-100">
          {sidebarExpanded ? (
            <span className="text-xs text-gray-400">AGROSPACE</span>
          ) : (
            <div className="w-6 h-6 bg-gray-200 rounded-full" />
          )}
        </div>
      </aside>
      </>
      )}
      {!isLoggedIn ? (
        <Login onLogin={() => setIsLoggedIn(true)} />
      ) : (
        <>
          <main className="flex-1 min-h-screen md:ml-0 bg-gray-50">
            <div className="p-4 pt-12 md:pt-4">
              <h1 className="text-xl font-bold text-gray-900 mb-2">{currentItem?.label}</h1>
              {currentItem?.component}
            </div>
          </main>
        </>
      )}

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
