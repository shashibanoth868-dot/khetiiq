# KhetiIQ — Crop Profit Intelligence
Telangana-first web app per project PDF: farm/plot profile, soil entry, live weather, rule-based crop suitability (12 crops), profit calculator with conservative (downside)/expected/optimistic scenarios + break-even, crop portfolio optimizer (Plans A-D), mandi prices, crop calendar/workload, Telugu/English/Hindi UI, voice assistant, actual outcome tracker, printable report, PWA offline.

## Real data sources (checked 31 Dec 2026)
- **MSP Kharif 2026-27** (CCEA/PIB, 30 Sep 2026): Paddy ₹2,441/q, Maize ₹2,410, Tur ₹8,450, Soybean ₹5,708, Groundnut ₹7,517, Cotton (medium) ₹8,267, Jowar ₹4,023; Gram ₹5,875 (Rabi 2026-27). Crops without MSP (turmeric, chilli, tomato, onion) show no price until farmer fetches/enters mandi price.
- **Weather**: Open-Meteo live API (current + past 7d rain + 7-day forecast), no key.
- **GPS location**: browser geolocation → BigDataCloud reverse geocode (place name) + Google Maps link; place search via Open-Meteo Geocoding. Google Places API not used (needs paid key).
- **Soil estimate**: ISRIC SoilGrids v2.0 modelled pH/OC/texture at GPS point — not a lab test.
- **Mandi prices**: data.gov.in Agmarknet daily dataset (resource 9ef84268-d588-465a-a308-a864a43d0070); requires farmer's own free data.gov.in API key, stored only in browser.
- **Yield/cost/labour**: editable planning assumptions, not sourced farm data. Downside scenario = yield −25%, price −15%, cost +10%; explained in app as possible bad-season loss, not a prediction.
- Still needed for real launch: PJTSAU/KVK expert validation, IMD seasonal data, soil-lab OCR, backend accounts, buyer verification. Data stays in browser localStorage.

## Run
Open index.html or serve: `python3 -m http.server 8000`
Live: https://shashibanoth868-dot.github.io/khetiiq/

## Installable app + backend + Android
- **PWA (installable)**: manifest with 192/512/maskable PNG icons, standalone display, service worker offline shell (live APIs never cached), install prompt button, iOS apple-touch-icon. Install: open live URL in Chrome Android → ⋮ → Install app / Add to Home screen; iPhone Safari → Share → Add to Home Screen.
- **Backend API** (Vercel serverless, `api/`): `/api/health`, `/api/sources`, `/api/weather?lat=&lon=`, `/api/soil?lat=&lon=`, `/api/mandi?state=Telangana` (server key via `DATA_GOV_API_KEY` env), `GET/POST /api/farms`, `GET/POST /api/outcomes`. Frontend auto-posts farm/outcome saves and shows backend status.
- **Database**: set `DATABASE_URL` (Neon Postgres via Vercel integration) → permanent `khetiiq_records` table via @neondatabase/serverless. Without it, API uses in-memory storage that resets on cold start (health endpoint says so honestly).
- **Data pipeline**: `python3 scripts/collect_data.py [lat] [lon]` (env `DATA_GOV_API_KEY` for mandi) → `data/weather|soil|place|mandi|msp.json` with source+fetched_at. Run daily via cron/GitHub Actions on your machine.
- **Android app**: Capacitor config included (`capacitor.config.json`, appId in.khetiiq.app): `npm i && npx cap add android && npx cap sync && npx cap open android` (needs Android Studio/JDK — not available in this VM, APK not built here). TWA alternative: `twa-manifest.json` for Bubblewrap once live domain is final (needs JDK/Android SDK + Play signing).
