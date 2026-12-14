
const app = document.querySelector("#app");

const savedCity = localStorage.getItem("weatherpulse_city") || "Seoul";
let currentCity = savedCity;
let favorites = JSON.parse(localStorage.getItem("weatherpulse_favorites") || "[]");

const weatherInfo = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  48: ["Foggy", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "❄️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌧️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"]
};

app.innerHTML = `
  <div class="app">
    <header>
      <div class="brand"><span>☀</span> WeatherPulse</div>
      <div class="header-right">
        <span class="live"><i></i> LIVE WEATHER</span>
        <span id="today"></span>
      </div>
    </header>

    <main>
      <section class="hero">
        <div class="intro">
          <p class="eyebrow">YOUR PERSONAL WEATHER ASSISTANT</p>
          <h1>Weather, at a glance.</h1>
          <p class="subtitle">Real-time conditions and forecasts for the places that matter.</p>
        </div>

        <form id="searchForm" class="search">
          <span>⌕</span>
          <input id="cityInput" placeholder="Search any city..." autocomplete="off">
          <button type="submit">Search</button>
        </form>
      </section>

      <div id="message" class="message">Loading weather...</div>

      <section class="weather-card">
        <div class="weather-top">
          <div>
            <p class="eyebrow">CURRENT LOCATION</p>
            <h2 id="cityName">Loading...</h2>
            <p id="countryName" class="muted">Please wait</p>
          </div>
          <button id="favoriteBtn" class="favorite" title="Save favourite">☆</button>
        </div>

        <div class="current-weather">
          <div>
            <div class="temperature"><span id="temperature">--</span><sup>°C</sup></div>
            <p id="condition" class="condition">Loading conditions...</p>
            <p id="feelsLike" class="muted">Feels like --°</p>
          </div>
          <div id="weatherIcon" class="weather-icon">🌤️</div>
        </div>

        <div class="details">
          <div class="detail"><span>💧</span><div><small>Humidity</small><strong id="humidity">--%</strong></div></div>
          <div class="detail"><span>💨</span><div><small>Wind speed</small><strong id="wind">-- km/h</strong></div></div>
          <div class="detail"><span>🌡️</span><div><small>Air quality</small><strong id="aqi">--</strong></div></div>
          <div class="detail"><span>🌧️</span><div><small>Rain chance</small><strong id="rain">--%</strong></div></div>
        </div>
      </section>

      <section class="forecast-section">
        <div class="section-heading">
          <div><p class="eyebrow">PLAN AHEAD</p><h2>5-Day Forecast</h2></div>
          <span class="muted">Daily outlook</span>
        </div>
        <div id="forecast" class="forecast">
          <p class="muted">Loading forecast...</p>
        </div>
      </section>

      <section class="favorites-section">
        <div class="section-heading">
          <div><p class="eyebrow">QUICK ACCESS</p><h2>Your Favourite Cities</h2></div>
        </div>
        <div id="favorites" class="favorites"></div>
      </section>
    </main>

    <footer>
      <p>WeatherPulse · Powered by Open-Meteo API</p>
      <p>Weather data updates whenever you search for a city.</p>
    </footer>
  </div>
`;

const style = document.createElement("style");
style.textContent = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap');

*{box-sizing:border-box}
body{margin:0;background:#f4f7fb;color:#17243b;font-family:'DM Sans',sans-serif}
.app{min-height:100vh}
header{height:76px;background:white;border-bottom:1px solid #e8edf4;display:flex;align-items:center;justify-content:space-between;padding:0 8%;gap:15px}
.brand{font-family:Outfit,sans-serif;font-size:23px;font-weight:800;letter-spacing:-1px}
.brand span{color:#f4a623;margin-right:7px}
.header-right{display:flex;align-items:center;gap:22px;color:#8290a5;font-size:12px}
.live{color:#259b76;font-weight:700;letter-spacing:1px}
.live i{display:inline-block;width:7px;height:7px;background:#27ba87;border-radius:50%;margin-right:6px}
main{max-width:1080px;margin:auto;padding:55px 24px}
.hero{display:flex;align-items:end;justify-content:space-between;gap:25px;margin-bottom:35px}
.eyebrow{font-size:10px;font-weight:700;letter-spacing:2px;color:#8a9ab1;margin:0 0 10px}
h1,h2{font-family:Outfit,sans-serif;margin:0;letter-spacing:-1px}
h1{font-size:38px}
.subtitle,.muted{color:#8795a9;font-size:13px}
.search{display:flex;background:white;border:1px solid #e3eaf2;border-radius:12px;padding:6px 7px 6px 15px;align-items:center;width:340px;box-shadow:0 5px 20px #263e5c08}
.search span{font-size:23px;color:#91a0b4}
.search input{border:0;outline:0;min-width:0;flex:1;padding:10px;font:inherit;font-size:13px}
button{cursor:pointer;font-family:inherit}
.search button{background:#2463eb;color:white;border:0;border-radius:8px;padding:11px 16px;font-weight:700}
.weather-card{background:linear-gradient(120deg,#172f58,#285b9d);border-radius:22px;padding:30px 36px;color:white;box-shadow:0 18px 40px #193c7020}
.weather-card .eyebrow{color:#b8cce8}
.weather-top{display:flex;justify-content:space-between;align-items:start}
.weather-top h2{font-size:27px}
.weather-top .muted{color:#c0d0e5;margin:6px 0}
.favorite{border:1px solid #ffffff55;background:#ffffff18;color:white;border-radius:50%;width:40px;height:40px;font-size:25px}
.current-weather{display:flex;justify-content:space-between;align-items:center;padding:18px 0 25px}
.temperature{font-family:Outfit,sans-serif;font-size:76px;font-weight:600;letter-spacing:-5px}
.temperature sup{font-size:27px;vertical-align:top;letter-spacing:0}
.condition{font-size:17px;margin:0 0 6px}
.weather-card .muted{color:#c0d0e5}
.weather-icon{font-size:90px;filter:drop-shadow(0 8px 12px #0002)}
.details{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #ffffff30;padding-top:22px;gap:12px}
.detail{display:flex;align-items:center;gap:12px}
.detail>span{font-size:23px}
.detail small{display:block;color:#b9cce4;font-size:11px;margin-bottom:5px}
.detail strong{font-size:14px}
.forecast-section,.favorites-section{margin-top:48px}
.section-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:18px}
.section-heading h2{font-size:24px}
.forecast{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
.day{background:white;border:1px solid #e9eef5;border-radius:15px;text-align:center;padding:20px 8px;box-shadow:0 5px 20px #263e5c06}
.day strong{font-size:12px}
.day .icon{font-size:30px;margin:15px 0}
.day .temps{font-weight:700;font-size:14px}
.day small{display:block;color:#93a0b1;margin-top:7px}
.favorites{display:flex;flex-wrap:wrap;gap:10px}
.city-chip{background:white;border:1px solid #e4eaf2;padding:12px 17px;border-radius:10px;color:#38506f;font-weight:600;font-size:13px}
.city-chip:hover{border-color:#2463eb;color:#2463eb}
.message{font-size:12px;color:#71839b;margin:-20px 0 14px}
.message.error{color:#c44b4b}
footer{text-align:center;border-top:1px solid #e8edf4;padding:25px;color:#95a1b2;font-size:11px}
@media(max-width:700px){
 header{padding:0 18px;height:65px}.header-right{gap:8px}#today{display:none}
 main{padding:35px 16px}.hero{display:block}.hero h1{font-size:31px}
 .search{width:100%;margin-top:22px}.weather-card{padding:23px 20px}
 .temperature{font-size:62px}.weather-icon{font-size:65px}
 .details{grid-template-columns:repeat(2,1fr);row-gap:20px}
 .forecast{grid-template-columns:repeat(2,1fr)}
 .day:last-child{grid-column:span 2}
}
`;
document.head.appendChild(style);

document.querySelector("#today").textContent =
  new Date().toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" });

async function getWeather(city) {
  const message = document.querySelector("#message");
  message.className = "message";
  message.textContent = "Finding " + city + "...";

  try {
    const geoResponse = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(city) + "&count=1&language=en&format=json"
    );

    if (!geoResponse.ok) throw new Error("Could not connect to location service.");

    const geoData = await geoResponse.json();
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Check the spelling and try again.");
    }

    const place = geoData.results[0];
    const { latitude, longitude } = place;

    const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" +
      latitude + "&longitude=" + longitude +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=auto&forecast_days=5";

    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Weather data is temporarily unavailable.");

    const data = await weatherResponse.json();
    const current = data.current;
    const daily = data.daily;
    const condition = weatherInfo[current.weather_code] || ["Unknown", "🌤️"];

    document.querySelector("#cityName").textContent = place.name;
    document.querySelector("#countryName").textContent =
      [place.admin1, place.country].filter(Boolean).join(", ");
    document.querySelector("#temperature").textContent = Math.round(current.temperature_2m);
    document.querySelector("#condition").textContent = condition[0];
    document.querySelector("#weatherIcon").textContent = condition[1];
    document.querySelector("#feelsLike").textContent =
      "Feels like " + Math.round(current.apparent_temperature) + "°C";
    document.querySelector("#humidity").textContent = current.relative_humidity_2m + "%";
    document.querySelector("#wind").textContent = current.wind_speed_10m + " km/h";
    document.querySelector("#rain").textContent =
      (daily.precipitation_probability_max[0] ?? 0) + "%";

    await getAirQuality(latitude, longitude);

    document.querySelector("#forecast").innerHTML = daily.time.map((date, index) => {
      const info = weatherInfo[daily.weather_code[index]] || ["Cloudy", "🌤️"];
      const dayName = index === 0 ? "Today" :
        new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday:"short" });

      return `
        <div class="day">
          <strong>${dayName}</strong>
          <div class="icon">${info[1]}</div>
          <div class="temps">${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°</div>
          <small>${info[0]}</small>
          <small>Rain: ${daily.precipitation_probability_max[index] ?? 0}%</small>
        </div>`;
    }).join("");

    currentCity = place.name;
    localStorage.setItem("weatherpulse_city", currentCity);
    document.querySelector("#cityInput").value = "";
    updateFavoriteButton();
    renderFavorites();

    message.textContent = "✓ Live weather successfully updated.";
  } catch (error) {
    message.className = "message error";
    message.textContent = error.message;
  }
}

async function getAirQuality(lat, lon) {
  try {
    const response = await fetch(
      "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" +
      lat + "&longitude=" + lon + "&current=us_aqi"
    );
    if (!response.ok) throw new Error("Air quality unavailable");
    const data = await response.json();
    const value = data.current.us_aqi;
    let label = value <= 50 ? "Good" : value <= 100 ? "Moderate" :
      value <= 150 ? "Sensitive" : "Poor";
    document.querySelector("#aqi").textContent = value + " · " + label;
  } catch {
    document.querySelector("#aqi").textContent = "Unavailable";
  }
}

function updateFavoriteButton() {
  const button = document.querySelector("#favoriteBtn");
  const isSaved = favorites.some(city => city.toLowerCase() === currentCity.toLowerCase());
  button.textContent = isSaved ? "★" : "☆";
}

function renderFavorites() {
  const container = document.querySelector("#favorites");
  if (favorites.length === 0) {
    container.innerHTML = '<p class="muted">No favourite cities yet. Save a city using the star above.</p>';
    return;
  }

  container.innerHTML = favorites.map(city =>
    `<button class="city-chip" data-city="${city.replace(/"/g, "&quot;")}">📍 ${city}</button>`
  ).join("");

  container.querySelectorAll(".city-chip").forEach(button => {
    button.addEventListener("click", () => getWeather(button.dataset.city));
  });
}

document.querySelector("#searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const city = document.querySelector("#cityInput").value.trim();
  if (city) getWeather(city);
});

document.querySelector("#favoriteBtn").addEventListener("click", () => {
  const exists = favorites.some(city => city.toLowerCase() === currentCity.toLowerCase());

  if (exists) {
    favorites = favorites.filter(city => city.toLowerCase() !== currentCity.toLowerCase());
  } else {
    favorites.push(currentCity);
  }

  localStorage.setItem("weatherpulse_favorites", JSON.stringify(favorites));
  updateFavoriteButton();
  renderFavorites();
});

renderFavorites();
getWeather(currentCity);
