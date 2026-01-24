import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, CloudLightning, Thermometer, Wind } from 'lucide-react';

function Weather() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  // Porto Alegre as default location
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Using a free, no-key weather API (Open-Meteo)
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-30.0331&longitude=-51.23&current_weather=true');
        const data = await response.json();
        setWeather(data.current_weather);
      } catch (err) {
        console.error("Error fetching weather:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 600000); // Update every 10 mins
    return () => clearInterval(interval);
  }, []);

  if (loading) return null;
  if (!weather) return null;

  const getWeatherIcon = (code) => {
    if (code === 0) return <Sun size={16} className="text-yellow-400" />;
    if ([1, 2, 3].includes(code)) return <Cloud size={16} className="text-gray-300" />;
    if ([51, 53, 55, 61, 63, 65].includes(code)) return <CloudRain size={16} className="text-blue-400" />;
    if ([95, 96, 99].includes(code)) return <CloudLightning size={16} className="text-purple-400" />;
    return <Cloud size={16} />;
  };

  return (
    <div className="weather-widget">
      <div className="weather-location">Porto Alegre, RS</div>
      <div className="weather-main">
        {getWeatherIcon(weather.weathercode)}
        <span className="weather-temp">{Math.round(weather.temperature)}°C</span>
      </div>
    </div>
  );
}

export default Weather;
