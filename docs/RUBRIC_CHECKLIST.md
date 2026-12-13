# Final Project Rubric Checklist

## README and documentation

* Project title and description are in `README.md`.
* Target desktop and mobile browsers are listed.
* The developer manual is linked and included in the bottom half of `README.md`.
* A full developer manual is also stored in `docs/DEVELOPER_MANUAL.md`.
* Installation, server, tests, API endpoints, bugs, and future plans are documented.

## Front end

* The browser uses Fetch API calls to backend routes only.
* Home loads study spots from `GET /api/spots`.
* Find Spots loads study spots from `GET /api/spots`.
* Find Spots loads reviews from `GET /api/reviews`.
* Find Spots saves reviews through `POST /api/reviews`.
* Contemporary responsive CSS is shared by all pages.
* Chart.js displays a location category chart.
* Leaflet displays an interactive location map.
* The three required pages are Home, About, and Find Spots.

## Back end

* Express runs the Node.js server.
* Supabase stores and retrieves reviews.
* `GET /api/reviews` retrieves database data.
* `POST /api/reviews` writes database data.
* `GET /api/spots` requests external OpenStreetMap data.
* All required API routes are used by the front end.

## Deployment

* The source is prepared for a public GitHub repository.
* Vercel can detect `src/server.js` as the Express application.
* Static files are stored under `public`.
* The final deployment needs the `SUPABASE_URL` and `SUPABASE_ANON_KEY` environment variables.
