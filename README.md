# ReCircuit: MERN-Based E-Waste Collection & Recycling Optimization Platform

[![CI Test Suite](https://img.shields.io/badge/tests-18%20passed-emerald.svg)](./docs/TESTING.md)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF.svg)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB.svg)](https://react.dev/)
[![Node](https://img.shields.io/badge/Node-v25-339933.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Geospatial%202dsphere-47A248.svg)](https://www.mongodb.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900.svg)](https://leafletjs.com/)

**ReCircuit** is a full-stack web platform designed to streamline electronic waste (e-waste) disposal, connect environmentally conscious citizens with authorized recycling facilities, and optimize collection trip logistics using road-routing algorithms.

---

## Table of Contents
1. [Project Overview & Problem Statement](#1-project-overview--problem-statement)
2. [Key User Roles & Features](#2-key-user-roles--features)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Directory Structure](#5-directory-structure)
6. [Prerequisites & Installation](#6-prerequisites--installation)
7. [Environment Configuration](#7-environment-configuration)
8. [Database Setup & In-Memory Fallback](#8-database-setup--in-memory-fallback)
9. [Development Seed Data & Demo Accounts](#9-development-seed-data--demo-accounts)
10. [Running the Application](#10-running-the-application)
11. [Running Automated Tests](#11-running-automated-tests)
12. [Map & Road Routing Optimization Demonstration](#12-map--road-routing-optimization-demonstration)
13. [Deployment Guidelines](#13-deployment-guidelines)
14. [Limitations & Ethical Transparency](#14-limitations--ethical-transparency)
15. [Future Enhancements](#15-future-enhancements)

---

## 1. Project Overview & Problem Statement

Millions of obsolete laptops, mobile phones, chargers, displays, and lithium batteries are discarded into household waste streams each year. In landfills, heavy metals (lead, mercury, cadmium) risk leaking into ground aquifers, while valuable rare earth metals remain unrecovered.

Citizens frequently struggle to identify legitimate, authorized e-waste drop-off centers, while collection centers face logistical inefficiencies trying to schedule manual vehicle trips across urban areas.

**ReCircuit** solves both challenges by offering:
- An interactive geospatial locator map with real-time radius searching.
- A doorstep pickup dispatch workflow with verified status history.
- Batch management and road-network route optimization using OpenStreetMap and OSRM services.
- Real-time verifiable recycling impact analytics (actual recorded weight in kilograms).

---

## 2. Key User Roles & Features

### 👤 Citizen
- **Interactive Center Locator:** Search verified collection centers on Leaflet maps with custom GPS distance sorting and category filters.
- **Doorstep Pickup Requests:** Select categories (laptops, phones, batteries, etc.), quantities, estimated weights, and pinpoint pickup coordinates on a map.
- **Request Tracking:** Real-time status lifecycle (`pending` &rarr; `accepted` &rarr; `scheduled` &rarr; `collected` &rarr; `processed`).
- **Cancellation:** Cancel requests while in eligible states (`pending`, `accepted`, `scheduled`).
- **Personal Impact Dashboard:** Total devices recycled and verifiable kilograms diverted from landfills.

### 🏢 Collection Center Operator
- **Facility Onboarding:** Register facility address, operating radius (km), depot GPS coordinates, and accepted categories.
- **Pickup Request Management:** Review citizen requests, accept or reject dispatches, and record verified physical weights upon collection.
- **Pickup Batching:** Group unassigned accepted requests into daily collection circuits.
- **Route Optimization Engine:** Automatically calculate the nearest-neighbor road-route tour starting and returning to the center depot.
- **Route Comparison Metrics:** Compares original vs optimized visit sequence, distance reduction %, and estimated drive times.

### 🛡️ Platform Administrator
- **Facility Verification:** Approve or reject facility onboarding applications to ensure only verified recyclers appear on public maps.
- **User Directory:** Inspect registered citizens and facility accounts with search and role filters.
- **Global Dispatch Ledger:** Platform-wide transparency across all pickups.
- **Audit Ledger:** Immutable system audit trail capturing logins, status changes, and routing calculations.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router v7, Tailwind CSS, Leaflet & React-Leaflet, Recharts, Lucide React, Axios |
| **Backend** | Node.js, Express.js, Mongoose ODM, JWT Authentication, bcryptjs, Zod validation, Helmet, CORS, Express-Rate-Limit, Morgan |
| **Database** | MongoDB (with 2dsphere geospatial indexing), Embedded `mongodb-memory-server` for zero-config testing & local fallback |
| **Routing** | OpenStreetMap, Project-OSRM road distance matrix and geometry route services |
| **Testing** | Vitest, Supertest, mongodb-memory-server |

---

## 4. System Architecture

```text
┌────────────────────────────────────────────────────────┐
│                   React + Vite SPA                     │
│  (Tailwind CSS, React Router, Leaflet, Recharts, Axios)│
└───────────────────────────┬────────────────────────────┘
                            │ REST APIs (/api/v1)
                            ▼
┌────────────────────────────────────────────────────────┐
│                  Express.js Backend                    │
│   ┌────────────────────────────────────────────────┐   │
│   │ Middleware: Helmet, CORS, Rate Limit, Auth JWT │   │
│   ├────────────────────────────────────────────────┤   │
│   │ Controllers & Services Layer:                  │   │
│   │ - authService     - pickupService              │   │
│   │ - centerService   - batchService               │   │
│   │ - routingService  - analyticsService           │   │
│   │ - auditService    - notificationService        │   │
│   └───────────────────────┬────────────────────────┘   │
└───────────────────────────┼────────────────────────────┘
              ┌─────────────┴─────────────┐
              ▼                           ▼
┌───────────────────────────┐ ┌───────────────────────────┐
│          MongoDB          │ │    OSRM Routing Service   │
│ (2dsphere Geospatial Index│ │ (Road Matrix & Geometry   │
│  6 Collections & Audits)  │ │  Round-Trip TSP Tour)     │
└───────────────────────────┘ └───────────────────────────┘
```

---

## 5. Directory Structure

```text
recircuit/
├── client/                      # Frontend Application (React + Vite)
│   ├── public/
│   ├── src/
│   │   ├── api/                 # Centralized Axios API clients
│   │   ├── components/
│   │   │   ├── charts/          # Recharts visualizations
│   │   │   ├── common/          # StatusBadge, Modal, Alert, LoadingSpinner
│   │   │   ├── layout/          # Navbar, Sidebar, Footer
│   │   │   └── maps/            # CenterMap, RouteMap, LocationPickerMap
│   │   ├── context/             # AuthContext, NotificationContext
│   │   ├── layouts/             # PublicLayout, DashboardLayout
│   │   ├── pages/
│   │   │   ├── admin/           # Admin dashboard, approvals, audit logs
│   │   │   ├── center/          # Center dashboard, pickups, batches, routes
│   │   │   ├── citizen/         # Citizen dashboard, new pickup, my pickups
│   │   │   └── public/          # Landing page, centers locator, login, register
│   │   ├── routes/              # ProtectedRoute, AppRoutes
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                      # Backend API (Node.js + Express)
│   ├── scripts/
│   │   └── seed.js              # Database demo data seeder
│   ├── src/
│   │   ├── config/              # env.js, db.js
│   │   ├── controllers/         # Express endpoint controllers
│   │   ├── middleware/          # auth.js, validate.js, errorHandler.js, rateLimiter.js
│   │   ├── models/              # User, Center, PickupRequest, PickupBatch, Notification, AuditLog
│   │   ├── routes/              # Express API v1 route modules
│   │   ├── services/            # routingService, pickupService, batchService, analyticsService
│   │   ├── utils/               # geo.js, jwt.js, errors.js
│   │   ├── app.js               # Express application configuration
│   │   └── server.js            # Server entrypoint and graceful shutdown
│   ├── tests/                   # Automated test suites (Vitest + Supertest)
│   ├── package.json
│   └── vitest.config.js
│
├── docs/                        # Complete Engineering Documentation
│   ├── API.md                   # REST Endpoint contracts and schemas
│   ├── DATABASE.md              # MongoDB data models & lifecycle
│   ├── TESTING.md               # QA suite & execution verification
│   └── DEPLOYMENT.md            # Production deployment guidelines
├── IMPLEMENTATION_PLAN.md
├── README.md
└── package.json                 # Root orchestration package
```

---

## 6. Prerequisites & Installation

### Prerequisites
- **Node.js:** v18.0.0 or later (v25+ supported)
- **npm:** v9.0.0 or later

### Clone & Install
```bash
# 1. Install all dependencies across root, server, and client:
npm run install:all
```

---

## 7. Environment Configuration

### Backend Configuration (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```
Default configuration:
```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://localhost:27017/recircuit
JWT_SECRET=<your-strong-random-jwt-secret>
CLIENT_URL=http://localhost:5173
ROUTING_PROVIDER=osrm
OSRM_BASE_URL=https://router.project-osrm.org
USE_IN_MEMORY_DB=true
```

> **Zero-Config Notice:** Setting `USE_IN_MEMORY_DB=true` enables `mongodb-memory-server` in development mode, allowing the application to run immediately without installing local MongoDB or setting up Atlas credentials. To connect to an external database (e.g. Atlas), set `USE_IN_MEMORY_DB=false` and provide your `MONGODB_URI`.

### Frontend Configuration (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```bash
cp client/.env.example client/.env
```
Default configuration:
```env
VITE_API_BASE_URL=http://localhost:5001/api/v1
```

---

## 8. Database Setup & In-Memory Fallback

The backend database connection (`server/src/config/db.js`) includes an automatic fallback:
1. If `USE_IN_MEMORY_DB=true`, an in-memory replica is initialized automatically.
2. If configured with a standard `MONGODB_URI` but the local MongoDB service is offline, it automatically falls back to an in-memory database in non-production environments to avoid setup blockers.
3. In production (`NODE_ENV=production`), it strictly connects to the configured `MONGODB_URI` (e.g., MongoDB Atlas).

---

## 9. Development Seed Data & Demo Accounts

ReCircuit includes a repeatable demonstration seeding script that generates realistic test centers, pickups across various states, and a pre-configured routing batch in **New Delhi, India**.

Run the seed script:
```bash
npm run seed
```

### Pre-configured Demo Accounts
All accounts share the development password: **`Password123!`**

| Role | Email | Password | Access / Dashboard |
|---|---|---|---|
| **Platform Admin (MS Dhoni)** | `admin@recircuit.in` | `Password123!` | `/admin` (Center approvals, user list, audit logs, DB explorer) |
| **Collection Center 1 (Virat Kohli)** | `greenvalley@recircuit.in` | `Password123!` | `/center` (Connaught Place Hub, batches, route optimization) |
| **Collection Center 2 (Rohit Sharma)** | `ecotask@recircuit.in` | `Password123!` | `/center` (Okhla Phase III Depot, request management) |
| **Collection Center 3 (Jasprit Bumrah)** | `yamuna@recircuit.in` | `Password123!` | `/center` (Karol Bagh Refurbishers, request management) |
| **Resident (Sachin Tendulkar)** | `resident@recircuit.in` | `Password123!` | `/citizen` (Schedule pickup, track dispatches) |

> **Evaluation Tip:** On the login page (`/login`), click the one-click **"Quick Demo Accounts"** buttons to instantly fill credentials for any role!

---

## 10. Running the Application

### Option A: Run Both Client & Server Concurrently (Recommended)
From the project root:
```bash
npm run dev
```
- **Frontend App:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5001/api/v1](http://localhost:5001/api/v1)

### Option B: Run Services Separately
In terminal 1 (Backend):
```bash
cd server
npm run dev
```

In terminal 2 (Frontend):
```bash
cd client
npm run dev
```

---

## 11. Running Automated Tests

ReCircuit features a comprehensive automated backend test suite covering Authentication, Geospatial Discovery, Pickup Workflows, Route Optimization, and Analytics.

Run all tests from the project root:
```bash
npm test
```

**Test Execution Results:**
```text
 ✓ tests/centers.test.js (3 tests)
 ✓ tests/batches_routing.test.js (3 tests)
 ✓ tests/auth.test.js (5 tests)
 ✓ tests/pickups.test.js (5 tests)
 ✓ tests/analytics.test.js (2 tests)

 Test Files  5 passed (5)
      Tests  18 passed (18)
```
See [`docs/TESTING.md`](./docs/TESTING.md) for full test architecture and coverage details.

---

## 12. Map & Road Routing Optimization Demonstration

The centerpiece technical feature of ReCircuit is its automated road-route calculation and performance comparison.

### Step-by-Step Demonstration Walkthrough:
1. Log in as **Collection Center Operator (Virat Kohli)** (`greenvalley@recircuit.in` / `Password123!`).
2. Navigate to **Batches & Routes** (`/center/batches`).
3. Click on the pre-seeded batch: **`New Delhi Central & South Circuit`**.
4. In the **Circuit Visualizer**, observe:
   - Green Depot Marker (Connaught Place origin & finish location).
   - Blue Numbered Stop Markers (Jor Bagh, South Extension II, Greater Kailash I, Barakhamba Road).
   - Road polyline showing the actual drivable road geometry.
5. In the **Routing Intelligence & Metrics** panel, review:
   - **Original Sequence Distance** vs **Optimized Road Tour Distance**.
   - **Estimated Driving Travel Time**.
   - **Road Distance Reduction Percentage**.
   - Routing provider used (`osrm-route`).
6. Click **"Recalculate Route"** to trigger a live call to the OSRM road-routing engine.
7. Click **"Start Circuit"** to move the batch to `in_progress`.
8. Once pickups are collected, click **"Mark Circuit Completed"**.

---

## 13. Deployment Guidelines

- **Frontend:** Build with `npm run build` inside `client/` and deploy the generated `dist/` directory to Vercel, Netlify, or AWS S3.
- **Backend:** Deploy the `server/` directory to Render, Fly.io, Railway, or Heroku with Node.js 18+.
- **Database:** Provision a managed cluster on MongoDB Atlas and supply the connection string as `MONGODB_URI`.
- For detailed step-by-step production deployment instructions, refer to [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

---

## 14. Limitations & Ethical Transparency

- **Verification Scope:** Center verification badges indicate platform administrative review and do not replace formal government environmental clearances or EPA certifications.
- **Routing Heuristic:** Stop sequencing utilizes a nearest-neighbor TSP road-distance heuristic. While practical and effective for urban circuits, it is a heuristic rather than a mathematically guaranteed globally shortest tour.
- **Environmental Metrics:** ReCircuit reports honest, verifiable metrics (number of pickups, collected items, and verified scale weight in kg). It does not manufacture speculative carbon-offset figures without empirical laboratory lifecycle analyses.

---

## 15. Future Enhancements

- Real-time vehicle telematics via WebSocket integration.
- Multi-vehicle fleet optimization with truck weight capacity constraints.
- Digital chain-of-custody collection receipts via signed QR codes.
- SMS & Email dispatches via SendGrid / Twilio.
- Multi-modal hazardous materials transport warnings.

---

## License
Developed as an MCA Major Project. Released under the MIT License.
