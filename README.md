# Sublevel 13

A first-person survival-horror puzzle game built with React and Vite, backed by an Express API and MongoDB.

## Requirements

- Node.js and npm
- MongoDB, running locally or available through a connection URI

## Configure the backend

Create `backend/.env` and set your MongoDB connection URI:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
```

The backend selects the `sublevel13` database when connecting. Keep `.env` private; it is excluded from Git.

Install the backend dependencies and start the API:

```sh
cd backend
npm install
node server.js
```

The API listens on `http://localhost:5000`. Check its health at:

```text
http://localhost:5000/api/health
```

To insert or update the three puzzle records, with MongoDB running and `backend/.env` configured, run this from the `backend` directory:

```sh
node seed.js
```

The seed script uses upserts, so it can be run again safely.

## Run the frontend

In a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). Vite proxies `/api` requests to the backend at `http://localhost:5000`.

## Game audio

Audio assets are served from `frontend/public/assets/audio/`. Typing in puzzle answer fields plays a typing effect; room navigation plays walking and door effects; background music starts after five seconds of silence, then alternates five seconds of audio with five seconds of silence during gameplay.

## API

- `GET /api/health` — backend and database status
- `POST /api/puzzles/:puzzleId/validate` — validate a puzzle answer; supported IDs are `records`, `specimen`, and `security`

## Production build

From the `frontend` directory:

```sh
npm run build
```

The production files are written to `frontend/dist/`.

## Deploy with Vercel and Render

Use MongoDB Atlas for the production database, Render for the API, and Vercel for the frontend.

1. Create a MongoDB Atlas database and database user. Copy the connection URI for use as a secret environment variable; do not commit it.
2. Create a Render **Web Service** from this repository:
   - Root directory: `backend`
   - Build command: `npm ci`
   - Start command: `node server.js`
   - Environment variables:
     - `MONGODB_URI`: your Atlas connection URI
   - Health check path: `/api/health`
3. After the Render service is deployed, copy its public URL (for example, `https://your-api.onrender.com`).
4. Create a Vercel project from this repository:
   - Root directory: `frontend`
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_BASE_URL`, set to the Render URL, without a trailing slash
5. After Vercel deploys, copy its production URL. In Render, set `FRONTEND_URL` to that URL without a trailing slash (for example, `https://your-project.vercel.app`), then redeploy the backend.

Set `MONGODB_URI` and `FRONTEND_URL` only on Render, and `VITE_API_BASE_URL` only on Vercel. The Vite development proxy remains configured for local development.

Before deploying, seed the production database once. From the `backend` directory, with `MONGODB_URI` set to the Atlas URI in your local environment, run:

```sh
node seed.js
```

Verify the deployed API at `https://your-api.onrender.com/api/health`, then open the Vercel site and test puzzle validation. Render services on a free plan may take a short time to wake up after inactivity.
