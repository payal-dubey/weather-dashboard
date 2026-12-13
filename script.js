"use strict";

/* ---------- Config: all API URLs in one place ---------- */
const API = {
  geocode: "https://geocoding-api.open-meteo.com/v1/search",
  forecast: "https://api.open-meteo.com/v1/forecast"
};
const STORAGE_KEY = "lastCity";
const MAX_LEN = 60;

/* ---------- Weather code table (Open-Meteo / WMO) ---------- */
const WEATHER_CODES = {
  0: "Clear",
  1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Freezing fog",
  51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
  56: "Freezing drizzle", 57: "Heavy freezing drizzle",
  61: "Light rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Heavy freezing rain",
  71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
  80: "Light showers", 81: "Showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Severe thunderstorm with hail"
};
const describe = code => WEATHER_CODES[code] || "Unknown";

/* ---------- DOM ---------- */
const form = document.getElementById("form");
const input = document.getElementById("city");
const button = document.getElementById("submit");
const statusEl = document.getElementById("status");
const currentEl = document.getElementById("current");
const forecastEl = document.getElementById("forecast");

/* ---------- Helpers ---------- */
function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = "status" + (type ? " " + type : "");
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* Returns an error message, or "" if the input is valid. */
function validate(name) {
  if (!name) return "Type a city name.";
  if (name.length < 2) return "City name is too short.";
  if (name.length > MAX_LEN) return "City name is too long.";
  if (!/^[\p{L}\p{M}\s.'\-,]+$/u.test(name)) return "Use letters only (no numbers or symbols).";
  return "";
}

/* ---------- Data layer ---------- */
async function fetchJson(url, failMessage) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(failMessage);
  return res.json();
}

async function findCity(name) {
  const url = API.geocode + "?count=1&language=en&format=json&name=" + encodeURIComponent(name);
  const data = await fetchJson(url, "The search service is not responding.");
  if (!data.results || !data.results.length) throw new Error("City not found. Check the spelling and try again.");
  const c = data.results[0];
  return { name: c.name, country: c.country || c.admin1 || "", lat: c.latitude, lon: c.longitude };
}

async function getWeather(lat, lon) {
  const url = API.forecast +
    "?latitude=" + lat + "&longitude=" + lon +
    "&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
    "&forecast_days=5&timezone=auto";
  return fetchJson(url, "Could not load the forecast.");
}

/* ---------- Rendering ---------- */
function renderCurrent(city, weather) {
  const c = weather.current;
  const left = el("div");
  left.append(
    el("h2", "place", city.country ? city.name + ", " + city.country : city.name),
    el("p", "desc", describe(c.weather_code))
  );
  const right = el("div");
  right.append(
    el("p", "temp", Math.round(c.temperature_2m) + "°C"),
    el("p", "extra", "Humidity " + c.relative_humidity_2m + "%  |  Wind " + c.wind_speed_10m + " km/h")
  );
  currentEl.replaceChildren(left, right);
  currentEl.hidden = false;
}

function renderForecast(weather) {
  const d = weather.daily;
  const cards = d.time.map((iso, i) => {
    // Parse as local date parts to avoid timezone shifts
    const [y, m, day] = iso.split("-").map(Number);
    const date = new Date(y, m - 1, day);
    const card = el("article", "card day");
    card.append(
      el("p", "name", date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })),
      el("p", "label", describe(d.weather_code[i])),
      el("p", "max", "High " + Math.round(d.temperature_2m_max[i]) + "°C"),
      el("p", "min", "Low " + Math.round(d.temperature_2m_min[i]) + "°C")
    );
    return card;
  });
  forecastEl.replaceChildren(...cards);
}

function clearResults() {
  currentEl.hidden = true;
  currentEl.replaceChildren();
  forecastEl.replaceChildren();
}

/* ---------- Main flow ---------- */
let requestId = 0; // ignore stale responses if user searches again

async function search(name) {
  const error = validate(name);
  input.classList.toggle("invalid", Boolean(error));
  if (error) {
    clearResults();
    setStatus(error, "error");
    return;
  }

  const myId = ++requestId;
  button.disabled = true;
  setStatus("Loading...", "loading");

  try {
    const city = await findCity(name);
    const weather = await getWeather(city.lat, city.lon);
    if (myId !== requestId) return;
    renderCurrent(city, weather);
    renderForecast(weather);
    setStatus("");
    localStorage.setItem(STORAGE_KEY, name);
  } catch (err) {
    if (myId !== requestId) return;
    clearResults();
    // fetch() rejects with TypeError when the network is down
    const message = err instanceof TypeError
      ? "Network problem. Check your internet connection and try again."
      : err.message;
    setStatus(message, "error");
  } finally {
    if (myId === requestId) button.disabled = false;
  }
}

// Debounced so rapid repeat submits cannot flood the free API
const debouncedSearch = debounce(search, 300);

form.addEventListener("submit", function (e) {
  e.preventDefault();
  debouncedSearch(input.value.trim());
});

// Live validation feedback while typing (no API calls on key press)
input.addEventListener("input", function () {
  input.classList.remove("invalid");
  if (statusEl.classList.contains("error")) setStatus("");
});

/* ---------- Init: restore last city ---------- */
try {
  const last = localStorage.getItem(STORAGE_KEY);
  if (last) {
    input.value = last;
    search(last);
  } else {
    setStatus("Search for a city to see the weather.");
  }
} catch (e) {
  setStatus("Search for a city to see the weather.");
}
