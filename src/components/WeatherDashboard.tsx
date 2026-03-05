import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, 
  MapPin, Calendar, TrendingUp, AlertTriangle, RefreshCw, 
  Navigation, CloudSun, CloudMoon, Moon, CloudLightning,
  Gauge, Flower, Sprout, Tractor, Droplet, Wind as WindIcon,
  Sunrise, Sunset, Eye, CheckCircle, Info, Calculator, X
} from 'lucide-react';

// =============== Types ===============
interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windGusts: number;
  weatherCode: number;
  locationName: string;
  latitude: number;
  longitude: number;
  isDay: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  dewPoint: number;
  precipitation: number;
  cloudCover: number;
  evapotranspiration?: number;
  elevation?: number;
}

interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipitation: number;
  precipitationProbability: number;
  windSpeed: number;
  windGusts: number;
  humidity: number;
  uvIndex: number;
  evapotranspiration: number;
  soilMoisture?: number;
}

interface HourlyForecast {
  time: string;
  temperature: number;
  precipitation: number;
  precipitationProbability: number;
  windSpeed: number;
  humidity: number;
  weatherCode: number;
}

interface CropType {
  id: string;
  name: string;
  growthStage: string;
  waterRequirement: number; // mm per day
  frostTolerance: number; // °C
  windTolerance: number; // km/h
  diseaseRisk: {
    condition: string;
    risk: 'low' | 'medium' | 'high';
  }[];
}

interface Parcel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  crop?: CropType;
  soilType: string;
  area: number; // hectares
  lastIrrigation?: Date;
}

// =============== Données Agricoles ===============
const cropDatabase: CropType[] = [
  { id: 'maize', name: 'Maize', growthStage: 'Flowering', waterRequirement: 5.5, frostTolerance: 0, windTolerance: 25, diseaseRisk: [] },
  { id: 'wheat', name: 'Wheat', growthStage: 'Stem elongation', waterRequirement: 4.2, frostTolerance: -2, windTolerance: 30, diseaseRisk: [] },
  { id: 'teff', name: 'Teff', growthStage: 'Vegetative', waterRequirement: 3.5, frostTolerance: 5, windTolerance: 15, diseaseRisk: [] },
  { id: 'coffee', name: 'Coffee', growthStage: 'Flowering', waterRequirement: 6.0, frostTolerance: 2, windTolerance: 20, diseaseRisk: [] },
  { id: 'sorghum', name: 'Sorghum', growthStage: 'Heading', waterRequirement: 4.0, frostTolerance: 10, windTolerance: 35, diseaseRisk: [] },
  { id: 'barley', name: 'Barley', growthStage: 'Tillering', waterRequirement: 3.8, frostTolerance: -1, windTolerance: 25, diseaseRisk: [] },
  { id: 'sesame', name: 'Sesame', growthStage: 'Flowering', waterRequirement: 4.5, frostTolerance: 10, windTolerance: 20, diseaseRisk: [] },
  { id: 'chickpeas', name: 'Chickpeas', growthStage: 'Podding', waterRequirement: 3.2, frostTolerance: 5, windTolerance: 20, diseaseRisk: [] },
  { id: 'beans', name: 'Beans', growthStage: 'Flowering', waterRequirement: 4.0, frostTolerance: 2, windTolerance: 20, diseaseRisk: [] },
  { id: 'lentils', name: 'Lentils', growthStage: 'Vegetative', waterRequirement: 3.0, frostTolerance: -2, windTolerance: 25, diseaseRisk: [] },
  { id: 'potatoes', name: 'Potatoes', growthStage: 'Tuber initiation', waterRequirement: 5.0, frostTolerance: -1, windTolerance: 30, diseaseRisk: [] },
  { id: 'tomatoes', name: 'Tomatoes', growthStage: 'Flowering', waterRequirement: 6.5, frostTolerance: 2, windTolerance: 20, diseaseRisk: [] },
  { id: 'onions', name: 'Onions', growthStage: 'Bulb formation', waterRequirement: 4.5, frostTolerance: -2, windTolerance: 25, diseaseRisk: [] },
  { id: 'garlic', name: 'Garlic', growthStage: 'Bulb formation', waterRequirement: 4.0, frostTolerance: -2, windTolerance: 25, diseaseRisk: [] },
  { id: 'cabbage', name: 'Cabbage', growthStage: 'Head formation', waterRequirement: 5.0, frostTolerance: -3, windTolerance: 20, diseaseRisk: [] },
  { id: 'peppers', name: 'Peppers', growthStage: 'Flowering', waterRequirement: 5.5, frostTolerance: 5, windTolerance: 20, diseaseRisk: [] },
  { id: 'avocado', name: 'Avocado', growthStage: 'Fruit set', waterRequirement: 7.0, frostTolerance: 0, windTolerance: 30, diseaseRisk: [] },
  { id: 'mango', name: 'Mango', growthStage: 'Fruit development', waterRequirement: 6.5, frostTolerance: 2, windTolerance: 35, diseaseRisk: [] },
  { id: 'banana', name: 'Banana', growthStage: 'Vegetative', waterRequirement: 8.0, frostTolerance: 5, windTolerance: 40, diseaseRisk: [] },
  { id: 'papaya', name: 'Papaya', growthStage: 'Flowering', waterRequirement: 6.0, frostTolerance: 5, windTolerance: 30, diseaseRisk: [] },
];

// Ethiopian cities database
const ethiopianCities = [
  { name: 'Addis Ababa', lat: 9.032, lon: 38.746, region: 'Shewa' },
  { name: 'Dire Dawa', lat: 9.5902, lon: 41.8661, region: 'Dire Dawa' },
  { name: 'Jimma', lat: 7.673, lon: 36.834, region: 'Oromia' },
  { name: 'Bahir Dar', lat: 11.574, lon: 37.369, region: 'Amhara' },
  { name: 'Hawassa', lat: 7.062, lon: 38.476, region: 'Sidama' },
  { name: 'Gondar', lat: 12.600, lon: 37.433, region: 'Amhara' },
  { name: 'Mekelle', lat: 13.4967, lon: 39.4733, region: 'Tigray' },
  { name: 'Adama', lat: 8.54, lon: 39.27, region: 'Oromia' },
  { name: 'Arba Minch', lat: 6.0333, lon: 37.55, region: 'SNNPR' }
];

// Weather codes mapping
const weatherCodes: Record<number, { desc: string; icon: string; agricole: string }> = {
  0: { desc: 'Clear sky', icon: '☀️', agricole: 'Excellent for harvests' },
  1: { desc: 'Mainly clear', icon: '🌤️', agricole: 'Good conditions' },
  2: { desc: 'Partly cloudy', icon: '⛅', agricole: 'Normal conditions' },
  3: { desc: 'Overcast', icon: '☁️', agricole: 'Reduced photosynthesis' },
  45: { desc: 'Fog', icon: '🌫️', agricole: 'Risk of mildew' },
  48: { desc: 'Depositing rime fog', icon: '🌫️', agricole: 'Frost risk' },
  51: { desc: 'Light drizzle', icon: '🌧️', agricole: 'Good for irrigation' },
  53: { desc: 'Moderate drizzle', icon: '🌧️', agricole: 'Excessive humidity' },
  55: { desc: 'Dense drizzle', icon: '🌧️', agricole: 'Rot risk' },
  61: { desc: 'Slight rain', icon: '🌧️', agricole: 'Natural irrigation' },
  63: { desc: 'Moderate rain', icon: '🌧️', agricole: 'Good absorption' },
  65: { desc: 'Heavy rain', icon: '🌧️', agricole: 'Erosion risk' },
  71: { desc: 'Slight snow', icon: '🌨️', agricole: 'Natural protection' },
  73: { desc: 'Moderate snow', icon: '🌨️', agricole: 'Thermal insulation' },
  75: { desc: 'Heavy snow', icon: '🌨️', agricole: 'Breakage risk' },
  80: { desc: 'Rain showers', icon: '🌦️', agricole: 'Variable irrigation' },
  95: { desc: 'Thunderstorm', icon: '⛈️', agricole: 'Hail risk' }
};

// =============== Calculator Component ===============
const CalculatorModal = ({ onClose }: { onClose: () => void }) => {
  const [display, setDisplay] = useState('0');
  
  const handleBtn = (val: string) => {
    if (val === 'C') setDisplay('0');
    else if (val === '=') {
      try {
        // eslint-disable-next-line no-eval
        setDisplay(String(eval(display)));
      } catch {
        setDisplay('Error');
      }
    } else {
      setDisplay(prev => prev === '0' ? val : prev + val);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-100">
      <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 animate-fadeIn">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Calculator</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="bg-gray-100 p-4 rounded-xl mb-4 text-right text-3xl font-bold text-gray-800 overflow-hidden">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {['C', '(', ')', '/'].map(btn => (
            <button key={btn} onClick={() => handleBtn(btn)} className="p-3 bg-gray-200 rounded-lg font-semibold hover:bg-gray-300">{btn}</button>
          ))}
          {['7', '8', '9', '*'].map(btn => (
            <button key={btn} onClick={() => handleBtn(btn)} className="p-3 bg-white border border-gray-200 rounded-lg font-semibold hover:bg-gray-50">{btn}</button>
          ))}
          {['4', '5', '6', '-'].map(btn => (
            <button key={btn} onClick={() => handleBtn(btn)} className="p-3 bg-white border border-gray-200 rounded-lg font-semibold hover:bg-gray-50">{btn}</button>
          ))}
          {['1', '2', '3', '+'].map(btn => (
            <button key={btn} onClick={() => handleBtn(btn)} className="p-3 bg-white border border-gray-200 rounded-lg font-semibold hover:bg-gray-50">{btn}</button>
          ))}
          {['0', '.', '=', '%'].map(btn => (
            <button key={btn} onClick={() => handleBtn(btn)} className={`p-3 rounded-lg font-semibold ${btn === '=' ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-white border border-gray-200 hover:bg-gray-50'}`}>{btn}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

// =============== Main Component ===============
const WeatherDashboard: React.FC = () => {
  // États principaux
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecast[]>([]);
  const [loading, setLoading] = useState({
    current: true,
    forecast: true,
    hourly: true
  });
  const [error, setError] = useState<{
    type: 'geolocation' | 'api' | 'network' | null;
    message: string;
    retryable: boolean;
  } | null>(null);
  
  // Parcel management
  const [parcels, setParcels] = useState<Parcel[]>([
    {
      id: '1',
      name: 'North Plot',
      latitude: 9.032,
      longitude: 38.746,
      soilType: 'Clay-loam',
      area: 2.5,
      crop: cropDatabase[0]
    }
  ]);
  const [selectedParcel, setSelectedParcel] = useState<string>('1');
  
  // Préférences utilisateur
  const [userCrop, setUserCrop] = useState<CropType>(cropDatabase[0]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [units, setUnits] = useState<'metric' | 'imperial'>('metric');
  const [refreshInterval, setRefreshInterval] = useState<number>(30); // minutes
  
  const [liveLocation, setLiveLocation] = useState<{lat: number, lon: number, alt: number | null} | null>(null);
  // Compass & Calculator State
  const [showCalculator, setShowCalculator] = useState(false);
  const [heading, setHeading] = useState(0);
  const [compassAvailable, setCompassAvailable] = useState<boolean | null>(null);
  const [compassError, setCompassError] = useState<string | null>(null);
  // Filtre passe-bas pour stabiliser la boussole
  const filterAlpha = 0.2;

  // Version corrigée du gestionnaire d'orientation
  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let newHeading = 0;
    
    if ((event as any).webkitCompassHeading !== undefined) {
      // iOS - déjà compensé et précis
      newHeading = (event as any).webkitCompassHeading;
    } else if (event.alpha !== null) {
      // Android - corriger l'orientation
      // Sur Android, on utilise alpha qui donne l'angle par rapport au nord magnétique
      // mais l'orientation est inversée par rapport à l'affichage
      newHeading = (360 - event.alpha) % 360;
      
      // Si le navigateur fournit une information de précision, on peut l'utiliser
      if ((event as any).webkitCompassAccuracy !== undefined) {
        // Ignorer les lectures imprécises
        if ((event as any).webkitCompassAccuracy > 50) {
          return; // Trop imprécis, on ignore cette lecture
        }
      }
    }

    // Appliquer un filtre passe-bas pour stabiliser l'affichage
    setHeading(prev => {
      // Si l'écart est trop grand, on saute le filtrage pour réagir plus vite
      if (Math.abs(prev - newHeading) > 180) {
        return newHeading;
      }
      // Filtre passe-bas : nouvelle valeur = ancienne * alpha + nouvelle * (1-alpha)
      const filtered = prev * filterAlpha + newHeading * (1 - filterAlpha);
      return Math.round(filtered);
    });
  }, []);

  useEffect(() => {
    if ('ondeviceorientationabsolute' in window) {
      (window as any).addEventListener('deviceorientationabsolute', handleOrientation as any);
    } else {
      (window as any).addEventListener('deviceorientation', handleOrientation);
    }
    return () => {
      if ('ondeviceorientationabsolute' in window) {
        (window as any).removeEventListener('deviceorientationabsolute', handleOrientation as any);
      } else {
        (window as any).removeEventListener('deviceorientation', handleOrientation);
      }
    };
  }, [handleOrientation]);

  const requestCompassPermission = () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      (DeviceOrientationEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            (window as any).addEventListener('deviceorientation', handleOrientation);
          }
        })
        .catch(console.error);
    }
  };

  // Watch Position for real-time updates
  useEffect(() => {
    if ('geolocation' in navigator) {
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          setLiveLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude, alt: pos.coords.altitude });
        },
        (err) => console.warn('Watch position error', err),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
      );
      return () => navigator.geolocation.clearWatch(id);
    }
  }, []);

  // =============== Utilitaires ===============
  const formatDate = (dateStr: string, format: 'short' | 'long' = 'short') => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: format === 'short' ? 'short' : 'long',
      day: 'numeric',
      month: format === 'short' ? 'short' : 'long'
    });
  };

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const convertTemp = (celsius: number): number => {
    return units === 'metric' ? celsius : (celsius * 9/5) + 32;
  };

  const convertSpeed = (kmh: number): number => {
    return units === 'metric' ? kmh : kmh * 0.621371;
  };

  // =============== Calculs Agricoles Avancés ===============
  const calculateEvapotranspiration = useCallback((
    temp: number,
    humidity: number,
    windSpeed: number,
    solarRadiation: number
  ): number => {
    // Formule simplifiée de Penman-Monteith
    const delta = 4098 * (0.6108 * Math.exp((17.27 * temp) / (temp + 237.3))) / Math.pow(temp + 237.3, 2);
    const gamma = 0.665 * 101.3 / 1000; // Constante psychrométrique
    const es = 0.6108 * Math.exp((17.27 * temp) / (temp + 237.3));
    const ea = es * (humidity / 100);
    const vpd = es - ea; // Vapor pressure deficit
    
    // Reference evapotranspiration (mm/day)
    const et0 = (0.408 * delta * solarRadiation + gamma * (900 / (temp + 273)) * windSpeed * vpd) 
               / (delta + gamma * (1 + 0.34 * windSpeed));
    
    return Math.max(0, Math.round(et0 * 10) / 10);
  }, []);

  const calculateDewPoint = useCallback((temp: number, humidity: number): number => {
    // Formule de Magnus-Tetens
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100);
    const dewPoint = (b * alpha) / (a - alpha);
    return Math.round(dewPoint * 10) / 10;
  }, []);

  const calculateDiseaseRisk = useCallback((
    weather: WeatherData,
    crop: CropType
  ): { risk: 'low' | 'medium' | 'high'; reason: string } => {
    let riskScore = 0;
    const reasons: string[] = [];

    // Mildiou (température 10-25°C, humidité > 90%)
    if (weather.temperature >= 10 && weather.temperature <= 25 && weather.humidity > 85) {
      riskScore += 3;
      reasons.push('Conditions favorable for mildew');
    }

    // Oïdium (température 15-27°C, humidité modérée)
    if (weather.temperature >= 15 && weather.temperature <= 27 && weather.humidity > 60 && weather.humidity < 80) {
      riskScore += 2;
      reasons.push('Powdery mildew risk');
    }

    // Rouille (humidité prolongée)
    if (weather.humidity > 80 && weather.precipitation > 0) {
      riskScore += 2;
      reasons.push('Rust risk');
    }

    // Gel
    if (weather.temperature <= crop.frostTolerance) {
      riskScore += 4;
      reasons.push(`Frost risk (temperature < ${crop.frostTolerance}°C)`);
    }

    // Vent fort
    if (weather.windSpeed > crop.windTolerance) {
      riskScore += 2;
      reasons.push('Strong wind - lodging risk');
    }

    let risk: 'low' | 'medium' | 'high' = 'low';
    if (riskScore >= 5) risk = 'high';
    else if (riskScore >= 3) risk = 'medium';

    return {
      risk,
      reason: reasons.length > 0 ? reasons.join(', ') : 'Favorable conditions'
    };
  }, []);

  const calculateIrrigationNeed = useCallback((
    weather: WeatherData,
    forecast: ForecastDay[],
    crop: CropType,
    lastIrrigation?: Date
  ): { need: 'urgent' | 'soon' | 'not-needed'; amount: number; reason: string } => {
    const et0 = weather.evapotranspiration || 3; // mm/day default
    const rainLast3Days = forecast.slice(0, 3).reduce((sum, day) => sum + day.precipitation, 0);
    const rainNext3Days = forecast.slice(1, 4).reduce((sum, day) => sum + day.precipitation, 0);
    
    // Crop water need (mm/day)
    const cropNeed = crop.waterRequirement;
    
    // Water balance
    const waterBalance = rainLast3Days - (cropNeed * 3);
    
    // Last irrigation (how many days ago?)
    let daysSinceIrrigation = 999;
    if (lastIrrigation) {
      daysSinceIrrigation = Math.floor((new Date().getTime() - lastIrrigation.getTime()) / (1000 * 3600 * 24));
    }

    if (waterBalance < -15 && daysSinceIrrigation > 3) {
      return {
        need: 'urgent',
        amount: Math.round(cropNeed * 2 * 10) / 10,
        reason: 'Severe water deficit - urgent irrigation'
      };
    } else if (waterBalance < -5 && daysSinceIrrigation > 5) {
      return {
        need: 'soon',
        amount: Math.round(cropNeed * 1.5 * 10) / 10,
        reason: 'Early water stress - plan irrigation'
      };
    } else if (rainNext3Days < 2 && waterBalance < 0) {
      return {
        need: 'soon',
        amount: Math.round(cropNeed * 10) / 10,
        reason: 'Little rain expected - monitoring recommended'
      };
    }
    
    return {
      need: 'not-needed',
      amount: 0,
      reason: 'Satisfactory water balance'
    };
  }, []);

  // =============== API Calls ===============
  const fetchWeather = useCallback(async (lat: number, lon: number, retryCount = 0) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      setLoading(prev => ({ ...prev, current: true, forecast: true, hourly: true }));
      setError(null);

      // Appel à l'API Open-Meteo
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?` +
        `latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,` +
        `wind_speed_10m,wind_gusts_10m,pressure_msl,visibility,uv_index,dew_point_2m,` +
        `precipitation,cloud_cover,is_day` +
        `&hourly=temperature_2m,precipitation,precipitation_probability,wind_speed_10m,` +
        `relative_humidity_2m,weather_code` +
        `&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,` +
        `precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,` +
        `relative_humidity_2m_max,uv_index_max,et0_fao_evapotranspiration` +
        `&timezone=auto`,
        { signal: controller.signal }
      );

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();

      // =============== Data Processing ===============
      
      // Données actuelles
      const currentWeather: WeatherData = {
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        windGusts: Math.round(data.current.wind_gusts_10m || 0),
        weatherCode: data.current.weather_code,
        locationName: await reverseGeocode(lat, lon),
        latitude: lat,
        longitude: lon,
        isDay: data.current.is_day,
        pressure: data.current.pressure_msl,
        visibility: data.current.visibility / 1000, // en km
        uvIndex: data.current.uv_index,
        dewPoint: data.current.dew_point_2m,
        precipitation: data.current.precipitation || 0,
        cloudCover: data.current.cloud_cover,
        elevation: data.elevation
      };

      // Add calculated evapotranspiration
      currentWeather.evapotranspiration = calculateEvapotranspiration(
        currentWeather.temperature,
        currentWeather.humidity,
        currentWeather.windSpeed,
        currentWeather.uvIndex * 100 // Approximation radiation solaire
      );

      setWeather(currentWeather);

      // Données horaires (prochaines 24h)
      const hourlyData: HourlyForecast[] = [];
      for (let i = 0; i < 24; i++) {
        hourlyData.push({
          time: data.hourly.time[i],
          temperature: Math.round(data.hourly.temperature_2m[i]),
          precipitation: data.hourly.precipitation[i],
          precipitationProbability: data.hourly.precipitation_probability[i],
          windSpeed: Math.round(data.hourly.wind_speed_10m[i]),
          humidity: data.hourly.relative_humidity_2m[i],
          weatherCode: data.hourly.weather_code[i]
        });
      }
      setHourlyForecast(hourlyData);

      // Prévisions 7 jours
      const dailyData = data.daily;
      const forecastData: ForecastDay[] = dailyData.time.slice(0, 7).map((date: string, i: number) => ({
        date,
        tempMax: Math.round(dailyData.temperature_2m_max[i]),
        tempMin: Math.round(dailyData.temperature_2m_min[i]),
        weatherCode: dailyData.weather_code[i],
        precipitation: dailyData.precipitation_sum[i] || 0,
        precipitationProbability: dailyData.precipitation_probability_max[i],
        windSpeed: Math.round(dailyData.wind_speed_10m_max[i]),
        windGusts: Math.round(dailyData.wind_gusts_10m_max[i]),
        humidity: dailyData.relative_humidity_2m_max[i],
        uvIndex: dailyData.uv_index_max[i],
        evapotranspiration: dailyData.et0_fao_evapotranspiration[i] || 0
      }));

      setForecast(forecastData);
      setLastUpdated(new Date());

    } catch (err: any) {
      clearTimeout(timeoutId);
      
      if (err.name === 'AbortError') {
        setError({
          type: 'network',
          message: 'The request took too long. Check your connection.',
          retryable: true
        });
      } else {
        console.error('Weather fetch error:', err);
        
        // Retry logic
        if (retryCount < 3) {
          setTimeout(() => {
            fetchWeather(lat, lon, retryCount + 1);
          }, 2000 * Math.pow(2, retryCount)); // Exponential backoff
        } else {
          setError({
            type: 'api',
            message: 'Unable to retrieve weather data. Using cache if available.',
            retryable: true
          });
        }
      }
    } finally {
      setLoading({ current: false, forecast: false, hourly: false });
    }
  }, [calculateEvapotranspiration]);

  const reverseGeocode = async (lat: number, lon: number): Promise<string> => {
    // D'abord, chercher dans notre base éthiopienne
    let minDistance = Infinity;
    let closestCity = ethiopianCities[0];
    
    for (const city of ethiopianCities) {
      const distance = Math.sqrt(
        Math.pow(city.lat - lat, 2) + 
        Math.pow(city.lon - lon, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestCity = city;
      }
    }

    // Si on est à moins de 0.5 degrés (~55km), on utilise notre base
    if (minDistance < 0.5) {
      return `${closestCity.name}, ${closestCity.region}`;
    }

    // Sinon, on tente Nominatim (OpenStreetMap)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?` +
        `format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'EthiopianAgricultureApp/1.0'
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.address) {
          const city = data.address.city || data.address.town || data.address.village;
          const country = data.address.country;
          if (city && country) {
            return `${city}, ${country}`;
          }
        }
      }
    } catch (error) {
      console.warn('Reverse geocoding failed, using approximation');
    }

    // Fallback
    return `${closestCity.name} (approximatif)`;
  };

  // =============== Gestion de la géolocalisation ===============
  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        type: 'geolocation',
        message: 'Geolocation is not supported by your browser.',
        retryable: false
      });
      fetchWeather(9.032, 38.746); // Fallback Addis Ababa
      return;
    }

    setLoading(prev => ({ ...prev, current: true }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeather(latitude, longitude);
        
        // Update selected parcel if it exists
        const updatedParcels = parcels.map(p => 
          p.id === selectedParcel 
            ? { ...p, latitude, longitude }
            : p
        );
        setParcels(updatedParcels);
      },
      (error) => {
        let message = 'Location error. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message += 'Please authorize access to your position.';
            break;
          case error.POSITION_UNAVAILABLE:
            message += 'Position unavailable.';
            break;
          case error.TIMEOUT:
            message += 'Timeout exceeded.';
            break;
        }
        setError({
          type: 'geolocation',
          message,
          retryable: error.code !== error.PERMISSION_DENIED
        });
        fetchWeather(9.032, 38.746); // Fallback
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  }, [fetchWeather, parcels, selectedParcel]);

  // =============== Initialisation ===============
  useEffect(() => {
    requestGeolocation();

    // Rafraîchissement automatique
    const intervalId = setInterval(() => {
      if (weather?.latitude && weather?.longitude) {
        fetchWeather(weather.latitude, weather.longitude);
      }
    }, refreshInterval * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [requestGeolocation, fetchWeather, refreshInterval]);

  // =============== Parcel management ===============
  const addParcel = () => {
    const newParcel: Parcel = {
      id: Date.now().toString(),
      name: `Plot ${parcels.length + 1}`,
      latitude: weather?.latitude || 9.032,
      longitude: weather?.longitude || 38.746,
      soilType: 'Undefined',
      area: 1,
      crop: undefined
    };
    setParcels([...parcels, newParcel]);
  };

  // Calculate water needs
  const currentParcel = parcels.find(p => p.id === selectedParcel);
  const currentCrop = currentParcel?.crop;
  const waterNeedPerDay = currentCrop && currentParcel 
    ? (currentCrop.waterRequirement * currentParcel.area * 10).toFixed(1) // mm/day * ha * 10 = m3/day
    : '0';
  const waterNeedPerWeek = currentCrop && currentParcel
    ? (currentCrop.waterRequirement * currentParcel.area * 10 * 7).toFixed(1)
    : '0';

  const updateParcelCrop = (parcelId: string, cropId: string) => {
    const crop = cropDatabase.find(c => c.id === cropId);
    setParcels(parcels.map(p => 
      p.id === parcelId ? { ...p, crop } : p
    ));
  };

  // =============== Rendu ===============
  if (!weather) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header avec contrôles */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Weather forecast</h1>
              <p className="text-sm text-gray-500">
                Agricultural Decision Support Tool
              </p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              {/* Sélecteur d'unités */}
              <select
                value={units}
                onChange={(e) => setUnits(e.target.value as 'metric' | 'imperial')}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="metric">°C / km/h</option>
                <option value="imperial">°F / mph</option>
              </select>

              {/* Intervalle de rafraîchissement */}
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={60}>1 hour</option>
                <option value={120}>2 hours</option>
              </select>

              <button
                onClick={requestGeolocation}
                className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                title="Utiliser ma position"
              >
                <Navigation className="w-4 h-4" />
                <span className="hidden sm:inline">My Location</span>
              </button>

              <button
                onClick={() => weather && fetchWeather(weather.latitude, weather.longitude)}
                disabled={loading.current}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading.current ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className={`container mx-auto px-4 mt-4`}>
          <div className={`p-4 rounded-lg flex items-start gap-3 ${
            error.type === 'geolocation' ? 'bg-yellow-50 border border-yellow-200' : 'bg-red-50 border border-red-200'
          }`}>
            <AlertTriangle className={`w-5 h-5 mt-0.5 ${
              error.type === 'geolocation' ? 'text-yellow-600' : 'text-red-600'
            }`} />
            <div className="flex-1">
              <p className={`font-medium ${
                error.type === 'geolocation' ? 'text-yellow-800' : 'text-red-800'
              }`}>
                {error.message}
              </p>
              {error.retryable && (
                <button
                  onClick={requestGeolocation}
                  className="mt-2 text-sm underline"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="container mx-auto px-4 py-6">
        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne de gauche - Conditions actuelles */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carte météo principale */}
            <div className="bg-linear-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-lg h-full flex flex-col justify-between">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-5 h-5" />
                    <h2 className="text-xl font-semibold">{weather.locationName}</h2>
                  </div>
                  <div className="flex items-end gap-4">
                    <span className="text-6xl font-bold">
                      {convertTemp(weather.temperature)}°{units === 'metric' ? 'C' : 'F'}
                    </span>
                    <div className="text-4xl">{weatherCodes[weather.weatherCode]?.icon || '☁️'}</div>
                  </div>
                  <p className="text-lg opacity-90 mt-2">
                    {weatherCodes[weather.weatherCode]?.desc || 'Variable conditions'}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3 bg-white/20 backdrop-blur rounded-xl p-4">
                  <div className="text-center">
                    <Thermometer className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm opacity-75">Feels Like</div>
                    <div className="font-semibold">
                      {convertTemp(weather.feelsLike)}°{units === 'metric' ? 'C' : 'F'}
                    </div>
                  </div>
                  <div className="text-center">
                    <Droplets className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm opacity-75">Humidity</div>
                    <div className="font-semibold">{weather.humidity}%</div>
                  </div>
                  <div className="text-center">
                    <Wind className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm opacity-75">Wind</div>
                    <div className="font-semibold">
                      {Math.round(convertSpeed(weather.windSpeed))} {units === 'metric' ? 'km/h' : 'mph'}
                    </div>
                  </div>
                  <div className="text-center">
                    <Gauge className="w-5 h-5 mx-auto mb-1" />
                    <div className="text-sm opacity-75">Pressure</div>
                    <div className="font-semibold">{weather.pressure} hPa</div>
                  </div>
                </div>
              </div>

              {/* Détails supplémentaires */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/20">
                <div>
                  <div className="text-sm opacity-75">Dew Point</div>
                  <div className="font-semibold">{weather.dewPoint}°C</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">Visibility</div>
                  <div className="font-semibold">{weather.visibility} km</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">UV Index</div>
                  <div className="font-semibold">{weather.uvIndex}</div>
                </div>
                <div>
                  <div className="text-sm opacity-75">ETP</div>
                  <div className="font-semibold">{weather.evapotranspiration} mm/j</div>
                </div>
              </div>

              {/* Compass and Calculator Section */}
              <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between">
                 {/* Calculator Button */}
                 <div className="flex-1 flex justify-start">
                   <button 
                     onClick={() => setShowCalculator(true)}
                     className="flex flex-col items-center gap-1 bg-white/20 hover:bg-white/30 transition-all p-3 rounded-xl backdrop-blur-sm group min-w-20"
                   >
                     <div className="p-2 bg-white/20 rounded-full group-hover:scale-110 transition-transform">
                       <Calculator className="w-5 h-5" />
                     </div>
                     <span className="text-xs font-medium">Calc</span>
                   </button>
                 </div>

                 <div className="flex-0 flex justify-center">
                   {/* Compass */}
                   <div 
                      className={`relative w-32 h-32 shrink-0 cursor-pointer ${compassAvailable === false ? 'opacity-75' : ''}`} 
                      onClick={requestCompassPermission} 
                      title={compassError || (compassAvailable === false ? 'Cliquez pour activer via géolocalisation' : 'Cliquez pour activer la boussole sur iOS')}
                    >
                      <div className="absolute inset-0 rounded-full border-4 border-white/30 bg-black/20 backdrop-blur-md shadow-inner flex items-center justify-center">
                          {/* Rotating Dial */}
                          <div 
                              className="absolute inset-2 rounded-full transition-transform duration-300 ease-out"
                              style={{ transform: `rotate(${-heading}deg)` }}
                          >
                              <div className="absolute top-1 left-1/2 -translate-x-1/2 text-red-500 font-bold text-sm">N</div>
                              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-white font-bold text-sm">S</div>
                              <div className="absolute left-1 top-1/2 -translate-y-1/2 text-white font-bold text-sm">W</div>
                              <div className="absolute right-1 top-1/2 -translate-y-1/2 text-white font-bold text-sm">E</div>
                              
                              {/* Ticks */}
                              {[...Array(12)].map((_, i) => (
                                  <div 
                                      key={i} 
                                      className={`absolute top-0 left-1/2 -translate-x-1/2 w-0.5 ${i % 3 === 0 ? 'h-3 bg-white' : 'h-1.5 bg-white/50'}`}
                                      style={{ transformOrigin: '50% 56px', transform: `rotate(${i * 30}deg)` }}
                                  />
                              ))}
                          </div>
                          
                          {/* Center Value */}
                          <div className="z-10 text-center">
                              <div className="text-xl font-bold text-white">{Math.round(heading)}°</div>
                          </div>
                          
                          {/* Fixed Indicator */}
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-8 border-t-red-500 drop-shadow-md" />
                      </div>
                   </div>
                 </div>

                 {/* GPS Coordinates */}
                 <div className="flex-1 flex justify-end">
                   <div className="text-right min-w-25">
                      <div className="text-[10px] text-white/60 uppercase tracking-wider font-semibold mb-1">Coordinates</div>
                      <div className="font-mono text-sm text-white leading-tight">{(liveLocation?.lat || weather.latitude).toFixed(4)}° N</div>
                      <div className="font-mono text-sm text-white leading-tight">{(liveLocation?.lon || weather.longitude).toFixed(4)}° E</div>
                      <div className="mt-2 text-[10px] text-white/60 uppercase tracking-wider font-semibold mb-1">Elevation</div>
                      <div className="font-mono text-sm text-white leading-tight">~{Math.round(liveLocation?.alt || weather.elevation || 2350)}m</div>
                   </div>
                 </div>
              </div>
            </div>
          </div>

          {/* Colonne de droite - Outils agricoles */}
          <div className="space-y-6">
            {/* Water Requirement Calculator */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Water Requirement Calculator</h3>
              </div>
              
              <select
                value={selectedParcel}
                onChange={(e) => setSelectedParcel(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded-lg mb-4"
              >
                {parcels.map(parcel => (
                  <option key={parcel.id} value={parcel.id}>
                    {parcel.name} - {parcel.crop?.name || 'No crop'} ({parcel.area} ha)
                  </option>
                ))}
              </select>

              {parcels.find(p => p.id === selectedParcel) && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-600">Crop</label>
                    <select
                      value={parcels.find(p => p.id === selectedParcel)?.crop?.id || ''}
                      onChange={(e) => updateParcelCrop(selectedParcel, e.target.value)}
                      className="w-full p-2 border border-gray-200 rounded-lg mt-1"
                    >
                      <option value="">Select a crop</option>
                      {cropDatabase.map(crop => (
                        <option key={crop.id} value={crop.id}>{crop.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-600">Soil Type</label>
                    <input
                      type="text"
                      value={parcels.find(p => p.id === selectedParcel)?.soilType || ''}
                      onChange={(e) => {
                        setParcels(parcels.map(p =>
                          p.id === selectedParcel ? { ...p, soilType: e.target.value } : p
                        ));
                      }}
                      className="w-full p-2 border border-gray-200 rounded-lg mt-1"
                      placeholder="Ex: Clay-loam"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">Area (ha)</label>
                    <input
                      type="number"
                      value={parcels.find(p => p.id === selectedParcel)?.area || 1}
                      onChange={(e) => {
                        setParcels(parcels.map(p =>
                          p.id === selectedParcel ? { ...p, area: Number(e.target.value) } : p
                        ));
                      }}
                      step="0.1"
                      min="0.1"
                      className="w-full p-2 border border-gray-200 rounded-lg mt-1"
                    />
                  </div>

                  {/* Calculation Result */}
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-900 mb-2">Estimated Water Needs</h4>
                    <div className="flex justify-between items-end">
                        <div>
                            <div className="text-2xl font-bold text-blue-700">{waterNeedPerDay} m³</div>
                            <div className="text-xs text-blue-600">per day</div>
                        </div>
                        <div className="text-right">
                             <div className="text-lg font-semibold text-blue-700">{waterNeedPerWeek} m³</div>
                             <div className="text-xs text-blue-600">per week</div>
                        </div>
                    </div>
                    <p className="text-xs text-blue-500 mt-2">
                        Based on {currentCrop?.name} requirements ({currentCrop?.waterRequirement} mm/day)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

            {/* Prévisions horaires */}
            <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hourly Forecast</h3>
              <div className="overflow-x-auto pb-4">
                <div className="flex gap-4 min-w-max">
                  {hourlyForecast.slice(0, 24).map((hour, index) => (
                    <div key={index} className="text-center min-w-20">
                      <div className="text-sm text-gray-500 mb-2">
                        {index === 0 ? 'Now' : formatTime(hour.time)}
                      </div>
                      <div className="text-2xl mb-2">{weatherCodes[hour.weatherCode]?.icon || '☁️'}</div>
                      <div className="font-semibold">
                        {convertTemp(hour.temperature)}°{units === 'metric' ? 'C' : 'F'}
                      </div>
                      {hour.precipitationProbability > 0 && (
                        <div className="text-xs text-blue-600 mt-1">
                          {hour.precipitationProbability}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Prévisions 7 jours */}
            <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">7-Day Forecast</h3>
              <div className="space-y-3">
                {forecast.map((day, index) => (
                  <div key={day.date} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg">
                    <div className="w-24 text-sm font-medium text-gray-600">
                      {index === 0 ? 'Today' : formatDate(day.date)}
                    </div>
                    <div className="text-2xl w-10">{weatherCodes[day.weatherCode]?.icon || '☁️'}</div>
                    <div className="flex-1 flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{convertTemp(day.tempMax)}°</span>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-500">{convertTemp(day.tempMin)}°</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Droplets className="w-4 h-4 text-blue-500" />
                        <span>{day.precipitation} mm</span>
                        {day.precipitationProbability > 0 && (
                          <span className="text-blue-600">({day.precipitationProbability}%)</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 ml-auto">
                        <WindIcon className="w-4 h-4" />
                        <span>{Math.round(convertSpeed(day.windSpeed))} {units === 'metric' ? 'km/h' : 'mph'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </div>
      </div>

      {/* Styles pour les animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>

      {/* Calculator Modal */}
      {showCalculator && <CalculatorModal onClose={() => setShowCalculator(false)} />}
    </div>
  );
};

export default WeatherDashboard;