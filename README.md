# Live Weather Dashboard

A responsive weather app that shows the current temperature, conditions and a 5-day forecast for any city. Built with vanilla HTML, CSS and JavaScript using `fetch` and `async/await`, with data from the free [Open-Meteo](https://open-meteo.com) Geocoding and Forecast APIs (no API key required).

**Live demo:** https://payal-dubey.github.io/weather-dashboard/

## Features
- City search with geocoding, then live weather by latitude and longitude
- Current temperature, conditions, humidity and wind speed
- 5-day forecast with daily high and low temperatures
- Loading, empty, error and success states
- Last searched city is remembered using `localStorage`
- Responsive layout for desktop and mobile

## Tech
HTML5, CSS3 (Grid and Flexbox), JavaScript (ES6+, Fetch API, async/await). No frameworks or dependencies.

## Project structure
```
index.html   Page structure
style.css    Styling and responsive layout
script.js    API calls, validation, rendering and state handling
```

## Running locally
Serve the folder with any static server (for example the VS Code Live Server extension) and open `index.html`.

## Error handling
- **Input validation:** empty, too short, too long, or non-letter input is rejected before any request, with a clear message and a highlighted input.
- **Loading state:** a "Loading..." status is shown and the Search button is disabled until the request finishes.
- **City not found:** if the geocoding API returns no results, a friendly "City not found" message is shown.
- **HTTP errors:** `response.ok` is checked before parsing JSON, and a readable error is thrown for geocoding and forecast failures.
- **Network problems:** `fetch` rejects with a `TypeError` when offline; this is caught and shown as a "Network problem" message.
- **Stale responses:** a request counter ignores outdated responses if the user searches again quickly.
- **Rate limiting:** submissions are debounced (300 ms) and no request is made on key press.
- **Safe rendering:** all API and user text is inserted with `textContent`, never `innerHTML`; user input is passed through `encodeURIComponent`.

## Data source
Weather data by [Open-Meteo](https://open-meteo.com) (CC BY 4.0).
