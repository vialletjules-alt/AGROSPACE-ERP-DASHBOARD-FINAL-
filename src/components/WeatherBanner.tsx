import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Wind, Droplets, Thermometer, Calendar, Droplet } from 'lucide-react';

interface WeatherBannerProps {
  compact?: boolean;
}

const WeatherBanner: React.FC<WeatherBannerProps> = ({ compact = false }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Generate 24-hour forecast
  const hourlyForecast = Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(currentTime.getTime() + i * 60 * 60 * 1000);
    return {
      time: i === 0 ? 'Now' : hour.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
      temp: Math.round(22 + Math.sin(i / 4) * 5),
      condition: i % 3 === 0 ? 'sunny' : i % 5 === 0 ? 'cloudy' : 'partly-cloudy'
    };
  });

  // Generate 7-day forecast
  const dailyForecast = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(currentTime.getTime() + i * 24 * 60 * 60 * 1000);
    return {
      day: day.toLocaleDateString('en-US', { weekday: 'short' }),
      high: Math.round(28 + Math.random() * 4),
      low: Math.round(18 + Math.random() * 3),
      condition: i === 0 ? 'sunny' : i === 2 ? 'rainy' : 'partly-cloudy'
    };
  });

  // Weather data
  const weatherData = {
    temperature: 25,
    humidity: 45,
    windSpeed: 12,
    uvIndex: 6,
    solarRadiation: 'High',
    feelsLike: 27,
    windChill: 17,
    condition: 'sunny'
  };

  // Irrigation recommendation based on humidity
  const getIrrigationRecommendation = () => {
    if (weatherData.humidity < 40) {
      return { text: 'Low humidity - increase irrigation frequency for optimal crop growth.', interval: 'Daily' };
    } else if (weatherData.humidity < 60) {
      return { text: 'Moderate humidity - maintain regular irrigation schedule.', interval: 'Every 2 days' };
    } else {
      return { text: 'High humidity - reduce irrigation to prevent fungal diseases.', interval: 'Every 3-4 days' };
    }
  };

  const irrigation = getIrrigationRecommendation();

  // Banner items for scrolling - including detailed hourly forecast
  const bannerItems = [
    // Hourly forecast - show first few hours in detail
    ...hourlyForecast.map(hour => ({
      icon: hour.condition === 'sunny' ? <Sun className="w-4 h-4" /> : 
            hour.condition === 'rainy' ? <CloudRain className="w-4 h-4" /> : 
            <Cloud className="w-4 h-4" />,
      label: hour.time,
      value: `${hour.temp}°`
    })),
    // Other weather data
    { icon: <Droplets className="w-4 h-4" />, label: 'Smart Irrigation', value: irrigation.interval },
    { icon: <Droplet className="w-4 h-4" />, label: 'Irrigation', value: irrigation.text },
    { icon: weatherData.solarRadiation === 'High' ? <Sun className="w-4 h-4" /> : <Cloud className="w-4 h-4" />, label: 'Solar Radiation', value: `${weatherData.solarRadiation}` },
    { icon: <Sun className="w-4 h-4" />, label: 'UV Index', value: `${weatherData.uvIndex}` },
    { icon: <Wind className="w-4 h-4" />, label: 'Wind', value: `${weatherData.windSpeed} km/h` },
    { icon: <Thermometer className="w-4 h-4" />, label: 'Feels Like', value: `${weatherData.feelsLike}°` },
  ];

  return (
    <div className="w-full bg-white border-b border-gray-200 shadow-sm">
      {/* Scrolling ticker */}
      <div className="bg-linear-to-r from-green-600 to-teal-600 text-white py-2 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap">
          {bannerItems.map((item, index) => (
            <span key={index} className="inline-flex items-center mx-6">
              {item.icon}
              <span className="ml-2 text-sm font-medium">{item.label}: {item.value}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeatherBanner;
