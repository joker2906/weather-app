import React, { useState, useEffect } from "react";
const Weather = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState(null);

  const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  }, []);

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch weather data");
      }
      const data = await response.json();
      return {
        temp: Math.round(data.main.temp),
        condition: data.weather[0].description,
        icon: data.weather[0].icon,
        wind: Math.round(data.wind.speed),
        humidity: data.main.humidity,
        city: data.name,
        country: data.sys.country,
        feelsLike: Math.round(data.main.feels_like),
      };
    } catch (error) {
      throw error;
    }
  };

  const fetchForecastByCoords = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch forecast data");
      }
      const data = await response.json();
      // Get daily forecast (every 8th item is next day)
      const dailyForecast = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
      return dailyForecast.map(item => ({
        date: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
        temp: Math.round(item.main.temp),
        icon: item.weather[0].icon,
        condition: item.weather[0].description,
      }));
    } catch (error) {
      throw error;
    }
  };

  const fetchWeatherByCity = async (cityName) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error("City not found");
      }
      const data = await response.json();
      return {
        temp: Math.round(data.main.temp),
        condition: data.weather[0].description,
        icon: data.weather[0].icon,
        wind: Math.round(data.wind.speed),
        humidity: data.main.humidity,
        city: data.name,
        country: data.sys.country,
        feelsLike: Math.round(data.main.feels_like),
      };
    } catch (error) {
      throw error;
    }
  };

  const fetchForecastByCity = async (cityName) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error("City not found");
      }
      const data = await response.json();
      const dailyForecast = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
      return dailyForecast.map(item => ({
        date: new Date(item.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' }),
        temp: Math.round(item.main.temp),
        icon: item.weather[0].icon,
        condition: item.weather[0].description,
      }));
    } catch (error) {
      throw error;
    }
  };

  const handleGetWeather = async () => {
    if (!city.trim() && !location) {
      setError("Please enter a city name or allow location access.");
      return;
    }
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);
    try {
      let weatherData, forecastData;
      if (city.trim()) {
        weatherData = await fetchWeatherByCity(city);
        forecastData = await fetchForecastByCity(city);
      } else if (location) {
        weatherData = await fetchWeatherByCoords(location.lat, location.lon);
        forecastData = await fetchForecastByCoords(location.lat, location.lon);
      }
      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location && !city.trim()) {
      handleGetWeather();
    }
  }, [location]);

  const getWeatherIcon = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  return (
    <div className="weather-app">
      <div className="weather-header">
        <h1>Weather Forecast</h1>
        <div className="search-container">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGetWeather()}
          />
          <button onClick={handleGetWeather} disabled={loading}>
            {loading ? "Loading..." : "Search"}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {weather && (
        <div className="current-weather">
          <div className="weather-main">
            <div className="location">
              <h2>{weather.city}, {weather.country}</h2>
            </div>
            <div className="temperature">
              <img src={getWeatherIcon(weather.icon)} alt={weather.condition} />
              <div className="temp-info">
                <span className="temp">{weather.temp}°C</span>
                <span className="feels-like">Feels like {weather.feelsLike}°C</span>
              </div>
            </div>
            <div className="condition">{weather.condition}</div>
          </div>
          <div className="weather-details">
            <div className="detail">
              <span className="label">Humidity</span>
              <span className="value">{weather.humidity}%</span>
            </div>
            <div className="detail">
              <span className="label">Wind Speed</span>
              <span className="value">{weather.wind} km/h</span>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast">
          <h3>5-Day Forecast</h3>
          <div className="forecast-container">
            {forecast.map((day, index) => (
              <div key={index} className="forecast-day">
                <div className="day">{day.date}</div>
                <img src={getWeatherIcon(day.icon)} alt={day.condition} />
                <div className="temp">{day.temp}°C</div>
                <div className="condition">{day.condition}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
