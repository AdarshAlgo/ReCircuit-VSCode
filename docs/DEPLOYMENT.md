# ReCircuit Deployment Guide

This guide describes how to deploy the ReCircuit full-stack platform across production environments.

---

## 1. Architecture Overview

- **Frontend:** Static Single-Page Application (SPA) built with Vite & React, hosted on Vercel, Netlify, or AWS S3 + CloudFront.
- **Backend:** Node.js Express server running on platforms like Render, Railway, Fly.io, or an AWS EC2 / Container instance.
- **Database:** MongoDB Atlas M0/M10 managed cluster with Geospatial 2dsphere indexing.
- **Routing Engine:** OpenStreetMap / Project-OSRM public demo API or a self-hosted OSRM container instance.

---

## 2. Environment Variables Configuration

### 2.1 Backend Environment Variables (`server/.env`)

| Variable | Recommended Production Value | Description |
|---|---|---|
| `NODE_ENV` | `production` | Enables Express production optimizations |
| `PORT` | `5000` (or injected by PaaS) | Listening port |
| `MONGODB_URI` | `mongodb+srv://<user>:<password>@cluster.mongodb.net/recircuit` | MongoDB Atlas URI |
| `JWT_SECRET` | *Strong 64+ char random string* | Used to sign and verify JWT authentication tokens |
| `CLIENT_URL` | `https://recircuit.vercel.app` | Allowed CORS frontend origin |
| `ROUTING_PROVIDER` | `osrm` | Routing backend provider |
| `OSRM_BASE_URL` | `https://router.project-osrm.org` (or self-hosted) | OSRM routing endpoint base URL |
| `USE_IN_MEMORY_DB` | `false` | Must be `false` in production |

### 2.2 Frontend Environment Variables (`client/.env`)

| Variable | Production Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `https://api.recircuit.org/api/v1` | Public backend API URL |

---

## 3. Database Deployment (MongoDB Atlas)

1. Create a free or dedicated cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write privileges to database `recircuit`.
3. Under **Network Access**, whitelist your backend IP address or `0.0.0.0/0` (with strong user credentials).
4. Copy the connection string and configure `MONGODB_URI` in the backend environment.
5. Indexes: Mongoose automatically initializes the `2dsphere` index on `Center.location` upon server startup.

---

## 4. Backend Deployment (Render / Railway / Fly.io)

### Example: Render
1. Create a new **Web Service** connected to your repository.
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add the environment variables from the table above in Render's dashboard.
4. Deploy the service and note the assigned HTTPS domain (e.g., `https://recircuit-api.onrender.com`).

---

## 5. Frontend Deployment (Vercel)

### Example: Vercel
1. Import the repository in [Vercel](https://vercel.com).
2. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable:
   - `VITE_API_BASE_URL`: `https://recircuit-api.onrender.com/api/v1`
4. Deploy. To support HTML5 History pushState routing without 404s on page refresh, Vercel automatically honors SPA redirects via `client/vercel.json` if configured:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

---

## 6. Self-Hosting OSRM (Optional Production Enhancement)

For high-throughput commercial route planning, you can run an OSRM container via Docker:

```bash
# 1. Download OpenStreetMap extract (e.g., California or regional PBF)
wget http://download.geofabrik.de/north-america/us/california-latest.osm.pbf

# 2. Extract and pre-process graph
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-extract -p /opt/car.lua /data/california-latest.osm.pbf
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-partition /data/california-latest.osrm
docker run -t -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-customize /data/california-latest.osrm

# 3. Launch OSRM routing daemon on port 5000
docker run -t -i -p 5000:5000 -v "${PWD}:/data" ghcr.io/project-osrm/osrm-backend osrm-routed --algorithm mld /data/california-latest.osrm
```

Set `OSRM_BASE_URL=http://your-osrm-host:5000` in the backend `.env`.
