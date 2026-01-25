import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, CloudLightning, Thermometer, Wind, MapPin } from 'lucide-react';

function Weather({ externalLocation }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  // Porto Alegre as default location
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        let lat = -30.0331;
        let lon = -51.23;

        // Try to get dynamic coordinates if geolocation is available
        if ("geolocation" in navigator) {
          const pos = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
          }).catch(() => null);

          if (pos) {
            lat = pos.coords.latitude;
            lon = pos.coords.longitude;
          }
        }

        // Using a free, no-key weather API (Open-Meteo)
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relative_humidity_2m,wind_speed_10m`);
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

  if (loading) return (
    <div className="weather-widget loading">
      <div className="weather-skeleton"></div>
    </div>
  );
  
  if (!weather) return null;

  const getWeatherDescription = (code) => {
    const codes = {
      0: 'Céu limpo, tri bueno!',
      1: 'Principalmente limpo', 2: 'Parcialmente nublado', 3: 'Encoberto, tchê',
      45: 'Nevoeiro na estância', 48: 'Nevoeiro com geada',
      51: 'Garoa leve', 53: 'Garoa moderada', 55: 'Garoa densa',
      61: 'Chuvinha de leve', 63: 'Chuva moderada', 65: 'Toró brabo',
      95: 'Trovoada no pampa', 96: 'Trovoada com granizo', 99: 'Temporal bagual'
    };
    return codes[code] || 'Tempo firme';
  };

  const getWeatherIcon = (code) => {
    if (code === 0) return <Sun size={18} className="text-yellow-400" />;
    if ([1, 2, 3].includes(code)) return <Cloud size={18} className="text-gray-300" />;
    if ([51, 53, 55, 61, 63, 65].includes(code)) return <CloudRain size={18} className="text-blue-400" />;
    if ([95, 96, 99].includes(code)) return <CloudLightning size={18} className="text-purple-400" />;
    return <Cloud size={18} />;
  };

  return (
    <div className="weather-container">
      <div className="weather-location-pill">
        <MapPin size={12} className="text-red-500" />
        <span>{externalLocation || 'Porto Alegre, RS'}</span>
      </div>
      <div className="weather-widget" title={getWeatherDescription(weather.weathercode)}>
        <div className="weather-main">
          {getWeatherIcon(weather.weathercode)}
          <span className="weather-temp">{Math.round(weather.temperature)}°C</span>
        </div>
        <div className="weather-info-expanded">
          <span className="weather-desc">{getWeatherDescription(weather.weathercode)}</span>
          <div className="weather-meta">
            <Wind size={12} /> {weather.windspeed} km/h
          </div>
        </div>
      </div>
    </div>
  );
}

export default Weather;
