# Developer Manual

## Audience

This manual is for developers who will maintain Study Spot Finder. It assumes knowledge of JavaScript, Node.js, REST APIs, and relational databases.

## Local installation

1. Install Node.js version 20 or later.
2. Clone the repository and open its main directory.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Create a Supabase project.
6. Open the Supabase SQL Editor and run `supabase_schema.sql`.
7. Add the project URL and anon key to `.env`.

## Running the application

Run `npm start`, then open `http://localhost:3000`.

For development with automatic restarts, run `npm run dev`.

## Running tests

Run `npm test`. The tests use the built in Node test runner and verify the conversion of OpenStreetMap data into the application's location format.

## Server API

### GET /api/spots

Requests libraries and cafes near the University of Maryland from the OpenStreetMap Nominatim API. It returns normalized study spot objects. If the provider is temporarily unavailable, it returns a small backup dataset and includes a warning.

### GET /api/reviews

Retrieves review records from the Supabase `reviews` table. Add `?spotId=VALUE` to retrieve reviews for one location.

### POST /api/reviews

Writes a review to the Supabase `reviews` table. The JSON body requires `spotId`, `spotName`, `reviewerName`, `rating`, and `comment`.

### GET /api/health

Returns the server status and whether Supabase environment variables are present.

## Database

The application uses one Supabase table named `reviews`. The setup script creates the table, validation checks, index, Row Level Security policies, and public read and insert permissions for the anonymous role.

## Deployment

1. Push the project to a public GitHub repository.
2. Import that repository into Vercel.
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the Vercel project environment variables.
4. Deploy the project.
5. Visit `/api/health` and confirm that `databaseConfigured` is true.
6. Open the site and submit one review to verify the complete data flow.

## Known bugs

The OpenStreetMap Nominatim service may respond slowly during periods of high traffic. The server caches successful results and uses backup locations when the provider fails. Some public locations do not include a website.

## Future development roadmap

Future developers can add user accounts, opening hours, walking directions, favorite locations, moderation tools, and more detailed study environment filters. They can also add caching through a database or Vercel storage service to reduce requests to OpenStreetMap.
