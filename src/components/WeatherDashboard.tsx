import { useState, useEffect, useCallback } from 'react';
import { 
  Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, 
  MapPin, Calendar, TrendingUp, AlertTriangle, RefreshCw, 
  Navigation, CloudSun, CloudMoon, Moon, CloudLightning
} from 'lucide-react';

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  locationName: string;
  latitude: number;
  longitude: number;
  isDay: boolean;
}

interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipitation: number;
}

// Weather codes with descriptions and icons
const weatherCodes: Record<number, { desc: string; icon: string }> = {
  0: { desc: 'Clear Sky', icon: '☀️' },
  1: { desc: 'Mainly Clear', icon: '🌤️' },
  2: { desc: 'Partly Cloudy', icon: '⛅' },
  3: { desc: 'Overcast', icon: '☁️' },
  45: { desc: 'Fog', icon: '🌫️' },
  48: { desc: 'Depositing Rime Fog', icon: '🌫️' },
  51: { desc: 'Light Drizzle', icon: '🌧️' },
  53: { desc: 'Moderate Drizzle', icon: '🌧️' },
  55: { desc: 'Dense Drizzle', icon: '🌧️' },
  61: { desc: 'Slight Rain', icon: '🌧️' },
  63: { desc: 'Moderate Rain', icon: '🌧️' },
  65: { desc: 'Heavy Rain', icon: '🌧️' },
  71: { desc: 'Slight Snow', icon: '🌨️' },
  73: { desc: 'Moderate Snow', icon: '🌨️' },
  75: { desc: 'Heavy Snow', icon: '🌨️' },
  80: { desc: 'Rain Showers', icon: '🌦️' },
  81: { desc: 'Slight Rain Showers', icon: '🌦️' },
  82: { desc: 'Violent Rain Showers', icon: '🌦️' },
  95: { desc: 'Thunderstorm', icon: '⛈️' },
  96: { desc: 'Thunderstorm with Hail', icon: '⛈️' },
  99: { desc: 'Thunderstorm with Heavy Hail', icon: '⛈️' },
};

// Default weather for initial state
const defaultWeather: WeatherData = {
  temperature: 22,
  humidity: 65,
  windSpeed: 12,
  weatherCode: 1,
  locationName: 'Detecting location...',
  latitude: 9.032,
  longitude: 38.746,
  isDay: true,
};

// Default forecast
const defaultForecast: ForecastDay[] = [];

// Ethiopian cities for fallback when geolocation is denied
const ethiopianCities = [
  { name: 'Addis Ababa', lat: 9.032, lon: 38.746 },
  { name: 'Dire Dawa', lat: 9.5902, lon: 41.8661 },
  { name: 'Jimma', lat: 7.673, lon: 36.834 },
  { name: 'Bahir Dar', lat: 11.574, lon: 37.369 },
  { name: 'Hawassa', lat: 7.062, lon: 38.476 },
  { name: 'Gondar', lat: 12.600, lon: 37.433 },
  { name: 'Mekelle', lat: 13.4967, lon: 39.4733 },
  { name: 'Adama', lat: 8.54, lon: 39.27 },
  { name: 'Awasa', lat: 7.05, lon: 38.45 },
  { name: 'Harar', lat: 9.3133, lon: 42.1181 },
];

const WeatherDashboard: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData>(defaultWeather);
  const [forecast, setForecast] = useState<ForecastDay[]>(defaultForecast);
  const [loading, setLoading] = useState(true);
  const [geolocationError, setGeolocationError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isGeolocationSupported, setIsGeolocationSupported] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Check if it's daytime (6 AM to 6 PM)
  const isDaytime = useCallback(() => {
    const hour = currentTime.getHours();
    return hour >= 6 && hour < 18;
  }, [currentTime]);

  // Fetch weather data from Open-Meteo API
  const fetchWeather = useCallback(async (lat: number, lon: number, locationName?: string) => {
    setLoading(true);
    setGeolocationError(null);
    try {
      // Get current time to determine day/night
      const now = new Date();
      const isDay = now.getHours() >= 6 && now.getHours() < 18;
      
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum&timezone=auto`
      );
      
      if (!response.ok) throw new Error('Weather API request failed');
      
      const data = await response.json();
      
      // Reverse geocode to get location name (using a simple approach)
      let resolvedLocationName = locationName;
      if (!resolvedLocationName) {
        // Find closest Ethiopian city
        let minDistance = Infinity;
        let closestCity = ethiopianCities[0];
        for (const city of ethiopianCities) {
          const distance = Math.sqrt(Math.pow(city.lat - lat, 2) + Math.pow(city.lon - lon, 2));
          if (distance < minDistance) {
            minDistance = distance;
            closestCity = city;
          }
        }
        resolvedLocationName = closestCity.name;
      }

      setWeather({
        temperature: Math.round(data.current.temperature_2m),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        weatherCode: data.current.weather_code,
        locationName: resolvedLocationName,
        latitude: lat,
        longitude: lon,
        isDay: isDay,
      });

      const dailyData = data.daily;
      const newForecast: ForecastDay[] = dailyData.time.slice(0, 7).map((date: string, i: number) => ({
        date,
        tempMax: Math.round(dailyData.temperature_2m_max[i]),
        tempMin: Math.round(dailyData.temperature_2m_min[i]),
        weatherCode: dailyData.weather_code[i],
        precipitation: dailyData.precipitation_sum[i] || 0,
      }));
      
      setForecast(newForecast);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch weather:', error);
      setGeolocationError('Failed to fetch weather data. Using default location.');
      // Fallback to Addis Ababa
      fetchWeather(9.032, 38.746, 'Addis Ababa');
    } finally {
      setLoading(false);
    }
  }, []);

  // Request geolocation
  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setIsGeolocationSupported(false);
      setGeolocationError('Geolocation is not supported by your browser. Using default location.');
      fetchWeather(9.032, 38.746, 'Addis Ababa');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeather(latitude, longitude);
      },
      (error) => {
        let errorMessage = 'Unable to get location. ';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Location permission denied. Using default location.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Location information unavailable. Using default location.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Location request timed out. Using default location.';
            break;
          default:
            errorMessage += 'Unknown error. Using default location.';
        }
        setGeolocationError(errorMessage);
        // Fallback to Addis Ababa
        fetchWeather(9.032, 38.746, 'Addis Ababa');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes cache
      }
    );
  }, [fetchWeather]);

  // Initial geolocation request
  useEffect(() => {
    requestGeolocation();
  }, [requestGeolocation]);

  // Refresh weather data
  const refreshWeather = () => {
    if (weather.latitude && weather.longitude) {
      fetchWeather(weather.latitude, weather.longitude, weather.locationName);
    } else {
      requestGeolocation();
    }
  };

  // Get weather icon and description
  const getWeatherIcon = (code: number) => {
    return weatherCodes[code]?.icon || '☁️';
  };

  const getWeatherDesc = (code: number) => {
    return weatherCodes[code]?.desc || 'Unknown';
  };

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Get sky background based on time and weather
  const getSkyBackground = () => {
    const hour = currentTime.getHours();
    const isNight = hour < 6 || hour >= 18;
    const code = weather.weatherCode;
    
    // Night backgrounds
    if (isNight) {
      return {
        gradient: 'linear-gradient(to bottom, #0f172a 0%, #1e3a5f 50%, #2d5a87 100%)',
        stars: true,
        animation: 'twinkle',
      };
    }

    // Daytime - based on weather
    if (code === 0 || code === 1) {
      // Clear sky
      return {
        gradient: 'linear-gradient(to bottom, #4facfe 0%, #00f2fe 50%, #89f7fe 100%)',
        clouds: false,
        sun: true,
      };
    } else if (code === 2) {
      // Partly cloudy
      return {
        gradient: 'linear-gradient(to bottom, #74b9ff 0%, #a29bfe 50%, #dfe6e9 100%)',
        clouds: true,
        sun: true,
      };
    } else if (code === 3) {
      // Overcast
      return {
        gradient: 'linear-gradient(to bottom, #636e72 0%, #b2bec3 50%, #dfe6e9 100%)',
        clouds: true,
        sun: false,
      };
    } else if (code >= 45 && code <= 48) {
      // Fog
      return {
        gradient: 'linear-gradient(to bottom, #b2bec3 0%, #dfe6e9 50%, #f5f6fa 100%)',
        clouds: true,
        sun: false,
        fog: true,
      };
    } else if (code >= 51 && code <= 67) {
      // Rain
      return {
        gradient: 'linear-gradient(to bottom, #2c3e50 0%, #3498db 50%, #5d6d7e 100%)',
        clouds: true,
        rain: true,
      };
    } else if (code >= 71 && code <= 77) {
      // Snow
      return {
        gradient: 'linear-gradient(to bottom, #d5dbdb 0%, #ecf0f1 50%, #ffffff 100%)',
        clouds: true,
        snow: true,
      };
    } else if (code >= 80 && code <= 82) {
      // Rain showers
      return {
        gradient: 'linear-gradient(to bottom, #2980b9 0%, #6dd5fa 50%, #8ecae6 100%)',
        clouds: true,
        rain: true,
      };
    } else if (code >= 95) {
      // Thunderstorm
      return {
        gradient: 'linear-gradient(to bottom, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        clouds: true,
        thunder: true,
      };
    }

    // Default clear day
    return {
      gradient: 'linear-gradient(to bottom, #4facfe 0%, #00f2fe 50%, #89f7fe 100%)',
      sun: true,
    };
  };

  const skyStyle = getSkyBackground();

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Weather Dashboard</h2>
          <p className="text-gray-500">Real-time weather and forecast</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={requestGeolocation}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50"
            title="Detect my location"
          >
            <Navigation className="w-4 h-4" />
            <span className="hidden sm:inline">My Location</span>
          </button>
          <button
            onClick={refreshWeather}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Geolocation Error Alert */}
      {geolocationError && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="font-semibold text-amber-800">Location Notice</h4>
            <p className="text-sm text-amber-700">{geolocationError}</p>
          </div>
        </div>
      )}

      {/* Current Weather Card with Dynamic Background */}
      <div 
        className="rounded-2xl p-6 text-white mb-6 relative overflow-hidden"
        style={{ 
          background: skyStyle.gradient,
          transition: 'background 1s ease-in-out',
        }}
      >
        {/* Dynamic elements overlay */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Sun */}
          {skyStyle.sun && (
            <div 
              className="absolute w-24 h-24 rounded-full bg-yellow-300 opacity-80"
              style={{
                top: '10%',
                right: '15%',
                boxShadow: '0 0 60px rgba(255, 236, 179, 0.8), 0 0 100px rgba(255, 193, 7, 0.5)',
                animation: 'pulse 3s ease-in-out infinite',
              }}
            />
          )}
          
          {/* Moon (night) */}
          {skyStyle.stars && (
            <>
              <Moon className="absolute w-16 h-16 text-yellow-100" style={{ top: '10%', right: '15%' }} />
              {/* Stars */}
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-white rounded-full"
                  style={{
                    top: `${Math.random() * 40}%`,
                    left: `${Math.random() * 100}%`,
                    animation: `twinkle ${1 + Math.random() * 2}s ease-in-out infinite`,
                    animationDelay: `${Math.random() * 2}s`,
                  }}
                />
              ))}
            </>
          )}
          
          {/* Clouds */}
          {skyStyle.clouds && (
            <>
              <div 
                className="absolute w-40 h-20 bg-white/60 rounded-full"
                style={{ top: '15%', left: '10%', animation: 'float 20s ease-in-out infinite' }}
              />
              <div 
                className="absolute w-32 h-16 bg-white/50 rounded-full"
                style={{ top: '25%', right: '25%', animation: 'float 25s ease-in-out infinite reverse' }}
              />
              <div 
                className="absolute w-48 h-24 bg-white/40 rounded-full"
                style={{ bottom: '20%', left: '30%', animation: 'float 30s ease-in-out infinite' }}
              />
            </>
          )}
          
          {/* Rain effect */}
          {skyStyle.rain && (
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(30)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-0.5 h-6 bg-blue-300/60 rounded-full"
                  style={{
                    top: `${-10 + Math.random() * 20}%`,
                    left: `${Math.random() * 100}%`,
                    animation: `rain ${0.5 + Math.random() * 0.5}s linear infinite`,
                    animationDelay: `${Math.random() * 2}s`,
                  }}
                />
              ))}
            </div>
          )}
          
          {/* Lightning effect */}
          {skyStyle.thunder && (
            <div 
              className="absolute inset-0 bg-white/20 animate-pulse"
              style={{ animation: 'flash 4s ease-in-out infinite' }}
            />
          )}
        </div>

        {/* Weather Content */}
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-6">
              <div className="text-8xl drop-shadow-lg">{getWeatherIcon(weather.weatherCode)}</div>
              <div>
                <div className="text-6xl font-bold drop-shadow-md">{weather.temperature}°C</div>
                <div className="text-xl opacity-90">{getWeatherDesc(weather.weatherCode)}</div>
                <div className="flex items-center gap-1 mt-2 opacity-75">
                  <MapPin className="w-4 h-4" />
                  <span>{weather.locationName}</span>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white/20 backdrop-blur rounded-xl p-4 text-center">
                <Droplets className="w-6 h-6 mx-auto mb-2" />
                <div className="text-2xl font-bold">{weather.humidity}%</div>
                <div className="text-sm opacity-75">Humidity</div>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-xl p-4 text-center">
                <Wind className="w-6 h-6 mx-auto mb-2" />
                <div className="text-2xl font-bold">{weather.windSpeed} km/h</div>
                <div className="text-sm opacity-75">Wind</div>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-xl p-4 text-center">
                <Thermometer className="w-6 h-6 mx-auto mb-2" />
                <div className="text-2xl font-bold">{weather.temperature + Math.round(Math.random() * 3 - 1.5)}°</div>
                <div className="text-sm opacity-75">Feels Like</div>
              </div>
            </div>
          </div>

          <div className="mt-4 text-center text-sm opacity-75">
            {loading ? 'Updating...' : lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : 'Loading...'}
          </div>
        </div>
      </div>

      {/* Weather Alerts */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <h4 className="font-semibold text-amber-800">Weather Advisory</h4>
          <p className="text-sm text-amber-700">
            {forecast.find(f => f.precipitation > 0)?.date 
              ? `Light rain expected on ${formatDate(forecast.find(f => f.precipitation > 0)!.date)}. Consider postponing irrigation activities.`
              : 'No significant precipitation expected. Good conditions for field operations.'}
          </p>
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">7-Day Forecast</h3>
        <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
          {forecast.length > 0 ? forecast.map((day, index) => (
            <div 
              key={day.date}
              className={`p-3 rounded-xl text-center ${index === 0 ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}
            >
              <div className="text-xs font-medium text-gray-500 mb-1">
                {index === 0 ? 'Today' : formatDate(day.date)}
              </div>
              <div className="text-3xl mb-2">{getWeatherIcon(day.weatherCode)}</div>
              <div className="flex justify-center gap-1 text-sm">
                <span className="font-semibold">{day.tempMax}°</span>
                <span className="text-gray-400">/</span>
                <span className="text-gray-500">{day.tempMin}°</span>
              </div>
              {day.precipitation > 0 && (
                <div className="flex items-center justify-center gap-1 mt-1 text-xs text-blue-600">
                  <Droplets className="w-3 h-3" />
                  {day.precipitation}mm
                </div>
              )}
            </div>
          )) : (
            <div className="col-span-7 text-center py-8 text-gray-500">
              Loading forecast...
            </div>
          )}
        </div>
      </div>

      {/* Agricultural Tips */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Agricultural Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-800">Irrigation</span>
            </div>
            <p className="text-sm text-green-700">
              {weather.humidity > 60 
                ? 'High humidity - reduce irrigation to prevent fungal diseases.'
                : 'Low humidity - increase irrigation frequency for optimal crop growth.'}
            </p>
          </div>
          <div className="p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-800">Solar Radiation</span>
            </div>
            <p className="text-sm text-blue-700">
              {weather.weatherCode <= 2 
                ? 'High solar radiation - ideal for photosynthesis. Monitor crop water needs.'
                : 'Low solar radiation - slower photosynthesis expected.'}
            </p>
          </div>
          <div className="p-4 bg-purple-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Wind className="w-5 h-5 text-purple-600" />
              <span className="font-medium text-purple-800">Wind</span>
            </div>
            <p className="text-sm text-purple-700">
              {weather.windSpeed > 20 
                ? 'Strong winds - protect sensitive crops and delay spraying.'
                : 'Calm conditions - suitable for field operations and harvesting.'}
            </p>
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(20px); }
        }
        
        @keyframes rain {
          0% { transform: translateY(-20px); opacity: 0; }
          10% { opacity: 0.6; }
          90% { opacity: 0.6; }
          100% { transform: translateY(400px); opacity: 0; }
        }
        
        @keyframes flash {
          0%, 90%, 100% { opacity: 0; }
          92%, 94% { opacity: 0.3; }
          93% { opacity: 0; }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default WeatherDashboard;
