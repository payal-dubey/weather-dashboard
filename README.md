# Live Weather Dashboard

Search a city and see live temperature, conditions and a 5-day forecast.
Built with plain HTML, CSS and JavaScript (fetch + async/await) using the free
[Open-Meteo](https://open-meteo.com) Geocoding and Forecast APIs (no API key).

## Run
Open `index.html` with VS Code Live Server (or any static server).

## How errors are handled
- **Empty / invalid input:** validated before any request (empty, too short/long, digits or symbols) with a clear message and a red input border.
- **Loading:** a "Loading..." status with spinner is shown and the Search button is disabled until the request finishes.
- **City not found:** the geocoding response has no `results`, so a friendly "City not found" message is shown.
- **Server errors:** `response.ok` is checked before reading JSON; a readable message is thrown for geocoding and forecast failures.
- **Network problem:** `fetch` rejects with a `TypeError` when offline; this is caught and shown as "Network problem...".
- **Race conditions:** a request id ignores stale responses if the user searches again quickly.
- **Safety:** all API/user text is inserted with `textContent` (never `innerHTML`).
- **Rate limits:** submits are debounced (300 ms) and nothing is fetched on key press.
- The last searched city is saved in `localStorage` and reloaded on the next visit.

## Publish with GitHub Pages
1. Create a GitHub repo and upload these files.
2. Settings > Pages > Deploy from branch > `main` / root.
3. Submit the live link, the repo link and the error-handling note above.
