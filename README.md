# LIS

## Run locally

1. Configure `server/.env` with `PORT`, `MONGO_URI`, and `JWT_SECRET`.
2. In one terminal, run `cd server`, `npm install`, and `npm run dev`.
3. In another terminal, run `cd client`, `npm install`, and `npm run dev`.

The Vite development server proxies `/api` requests to `http://localhost:5000`.
To use a different API, copy `client/.env.example` to `client/.env.local` and
set `VITE_API_URL` to the API base URL. The `/api` suffix is added automatically
when omitted.

## Deploy the frontend to Vercel

The root `vercel.json` builds the Vite client and serves client-side routes via
the SPA entry point. `client/.env.production` points the build at the existing
API deployment. If the API deployment changes, set `VITE_API_URL` in Vercel's
project environment variables to its URL, including `/api`, and redeploy.

The API server needs a reachable MongoDB instance and the server environment
variables `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`. Keep these values in the
backend host's environment settings, not in Git.
