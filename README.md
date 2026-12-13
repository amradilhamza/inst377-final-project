# Study Spot Finder

Study Spot Finder is a full stack web application that helps University of Maryland students find nearby libraries and cafes. Users can search and filter locations, view them on an interactive map, read student reviews, and submit new reviews.

## Target browsers

The application is designed for current versions of Chrome, Edge, Firefox, and Safari on desktop computers. The responsive layout also supports Safari on iOS and Chrome on Android.

## Live application

Add the final Vercel URL here after deployment.

## Developer manual

The complete developer manual is available at [docs/DEVELOPER_MANUAL.md](docs/DEVELOPER_MANUAL.md).

## Technology

The project uses HTML, CSS, JavaScript, Express, Supabase, OpenStreetMap, Leaflet, and Chart.js. The browser sends all data requests to the Express backend. The backend connects to Supabase and the OpenStreetMap Nominatim API.

## Developer Manual

### Install the application

1. Install Node.js version 20 or later.
2. Clone this repository.
3. Run `npm install` in the project directory.
4. Copy `.env.example` to `.env`.
5. Create a Supabase project and run `supabase_schema.sql` in its SQL Editor.
6. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `.env`.

### Run the application

Run `npm start` and open `http://localhost:3000`. Run `npm run dev` for automatic restarts during development.

### Run tests

Run `npm test`.

### Server API

* `GET /api/spots` retrieves public location data from OpenStreetMap.
* `GET /api/reviews` retrieves reviews from Supabase.
* `POST /api/reviews` validates and saves a review to Supabase.
* `GET /api/health` checks server and database configuration status.

### Known bugs

OpenStreetMap may occasionally respond slowly, so the server caches successful results and includes a small backup dataset. Some public map records do not include websites.

### Roadmap

Future versions can add accounts, favorites, opening hours, directions, review moderation, and additional study environment filters.
