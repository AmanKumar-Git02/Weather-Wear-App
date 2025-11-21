const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");

const elWeather = document.getElementById("weather-info");
const elClothing = document.getElementById("clothing-info");
const elLifestyle = document.getElementById("lifestyle-info");
const elForecast = document.getElementById("forecast-info");

function getWeatherDescription(code) {
  const map = {
    0: "Clear sky ☀️", 1: "Mainly clear 🌤️", 2: "Partly cloudy ⛅", 3: "Overcast ☁️",
    45: "Fog 🌫️", 48: "Rime fog 🌫️", 51: "Light drizzle 🌦️", 53: "Moderate drizzle 🌦️",
    55: "Dense drizzle 🌧️", 61: "Slight rain 🌦️", 63: "Moderate rain 🌧️", 65: "Heavy rain 🌧️",
    66: "Light freezing rain ❄️🌧️", 67: "Heavy freezing rain ❄️🌧️", 71: "Slight snow ❄️",
    73: "Moderate snow ❄️", 75: "Heavy snow ❄️", 77: "Snow grains 🌨️",
    80: "Rain showers 🌦️", 81: "Moderate rain showers 🌦️", 82: "Violent rain showers ⛈️",
    85: "Snow showers 🌨️", 86: "Heavy snow showers 🌨️",
    95: "Thunderstorm ⛈️", 96: "Thunderstorm with hail 🌩️", 99: "Severe thunderstorm with hail 🌩️"
  };
  return map[code] || "Unknown";
}

function getClothingSuggestion(temp) {
  if (temp < 10) return "Wear warm layers 🧣, jacket and gloves.";
  else if (temp < 20) return "A light jacket or hoodie 👕 is recommended.";
  else if (temp < 30) return "Wear light, breathable clothes ☀️.";
  else return "Stay hydrated 🥵 and wear cotton clothes.";
}

function getLifestyleSuggestion(code) {
  const desc = getWeatherDescription(code).toLowerCase();
  if (desc.includes("rain") || desc.includes("shower")) return "Carry an umbrella ☔ and avoid outdoor activities.";
  if (desc.includes("snow")) return "Drive carefully ❄️ and wear warm boots.";
  if (desc.includes("clear") || desc.includes("sun")) return "Use sunscreen 🧴 and stay hydrated.";
  if (desc.includes("fog")) return "Drive slowly 🌫️ and keep headlights on.";
  if (desc.includes("thunderstorm")) return "Stay indoors ⛈️ and unplug devices.";
  return "Have a great day 😊!";
}

async function geocode(city) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error("City not found");
  const { latitude, longitude, name, country } = data.results[0];
  return { lat: latitude, lon: longitude, label: `${name}, ${country}` };
}

async function fetchWeather(city) {
  try {
    const { lat, lon, label } = await geocode(city);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    const res = await fetch(url);
    const data = await res.json();
    const cur = data.current_weather;

    // Current weather
    elWeather.innerHTML = `
      <h4>${label}</h4>
      <p><b>Temperature:</b> ${cur.temperature}°C</p>
      <p><b>Wind Speed:</b> ${cur.windspeed} km/h</p>
      <p><b>Condition:</b> ${getWeatherDescription(cur.weathercode)}</p>
    `;

    // Clothing suggestions
    elClothing.textContent = getClothingSuggestion(cur.temperature);

    // Lifestyle suggestions
    elLifestyle.textContent = getLifestyleSuggestion(cur.weathercode);

    // 7-day forecast
    if (data.daily && data.daily.time) {
      const container = document.createElement("div");
      container.className = "forecast";

      const days = data.daily.time.slice(0, 7);
      const maxTemps = data.daily.temperature_2m_max.slice(0, 7);
      const minTemps = data.daily.temperature_2m_min.slice(0, 7);
      const wCodes = data.daily.weathercode.slice(0, 7);

      days.forEach((day, i) => {
        const dayDiv = document.createElement("div");
        dayDiv.className = "day";
        dayDiv.innerHTML = `
          <p><b>${day}</b></p>
          <p>${getWeatherDescription(wCodes[i])}</p>
          <p>${minTemps[i]}°C - ${maxTemps[i]}°C</p>
        `;
        container.appendChild(dayDiv);
      });

      elForecast.innerHTML = "";
      elForecast.appendChild(container);
    }

  } catch (err) {
    elWeather.textContent = err.message;
    elClothing.textContent = "—";
    elLifestyle.textContent = "—";
    elForecast.innerHTML = "";
  }
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) fetchWeather(city);
});

cityInput.addEventListener("keydown", e => {
  if (e.key === "Enter") searchBtn.click();
});