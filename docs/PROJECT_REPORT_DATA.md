# ReCircuit: Complete Project Report Data Dossier

> **Purpose of Document:** Comprehensive, verified technical and functional dataset for the **ReCircuit** MCA Major Project report. All file paths, package versions, schemas, APIs, algorithms, and test results reflect the actual implemented codebase.

---

## 1. Project Identity & Overview

| Attribute | Details |
|---|---|
| **Project Name** | ReCircuit |
| **Full Project Title** | ReCircuit: A MERN-Based E-Waste Collection and Recycling Optimization Platform |
| **Project Type** | MCA Major Project |
| **Development Mode** | Individual Developer Project |
| **Architecture Style** | Three-Layer Monolithic Modular REST Architecture (React SPA + Express API + MongoDB) |
| **Primary Stack** | MongoDB, Express.js, React 18, Node.js (MERN) |
| **Key Differentiator** | Geospatial center discovery (`2dsphere` `$geoNear`) + OSRM road-network batch route optimization using Nearest-Neighbor heuristic with route performance comparison |

### 1.1 Problem Statement
1. **Citizen Challenge:** People struggle to locate authorized, trustworthy e-waste collection centers for discarded electronics (laptops, smartphones, lithium batteries, monitors, chargers) and lack a transparent doorstep pickup and tracking workflow.
2. **Collection Center Challenge:** Recycling facilities lack a structured digital workflow to review incoming requests, track physical weights, group nearby pickups into batches, and plan fuel-efficient road collection routes.
3. **Administrative Challenge:** Platform governance requires facility vetting before public listing, cross-system visibility, and an immutable audit trail of critical state changes.

### 1.2 Objectives
- Provide an interactive map-based **Recycling Center Locator** displaying only admin-verified, active centers.
- Enable citizens to submit itemized **Doorstep Pickup Requests** with GPS pin coordinates, track lifecycle status changes, and cancel eligible requests.
- Empower verified collection centers to manage requests, record actual collected weights, group eligible requests into **Pickup Batches**, and generate road-optimized collection circuits via an **OSRM-compatible routing service**.
- Deliver **verifiable, database-backed analytics** (requests count, category distribution, recorded kilograms collected) rather than fabricated environmental claims.
- Enforce strict **security, validation, role-based access control (RBAC), object-level ownership, and audit logging**.

### 1.3 Scope Restrictions (Deliberate Design Boundaries)
To remain focused and maintainable as an individual MCA Major Project:
- **Included:** Role-based web platform (Citizen, Collection Center, Admin), JWT auth, Mongoose persistence, Leaflet/OpenStreetMap maps, OSRM road routing, Recharts analytics, in-app notifications, audit logs, and automated backend tests.
- **Excluded (Future Scope):** Microservices/Kubernetes, paid mandatory external APIs, native mobile apps, live hardware GPS trackers, payment gateways, custom ML/AI models, and multi-vehicle fleet capacity optimization.

---

## 2. Technology Stack & Exact Package Versions

### 2.1 Runtime & Tooling
- **Node.js:** v25.9.0 (ESM `"type": "module"`)
- **npm:** v11.12.1
- **Root Orchestration:** `concurrently` `^9.1.2`

### 2.2 Frontend Dependencies (`client/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `react` / `react-dom` | `^18.3.1` | Component-based UI rendering |
| `vite` | `^6.1.0` | Fast dev server, HMR, and production bundler |
| `react-router-dom` | `^7.1.5` | Client-side routing and role-guarded routes |
| `tailwindcss` | `^3.4.17` | Utility-first responsive styling (forest green, teal, slate palette) |
| `axios` | `^1.7.9` | Centralized HTTP client with JWT request/response interceptors |
| `leaflet` | `^1.9.4` | Interactive OpenStreetMap rendering |
| `react-leaflet` | `^4.2.1` | React bindings for Leaflet maps, markers, and polylines |
| `recharts` | `^2.15.1` | Responsive SVG data charts (Pie, Bar, Area charts) |
| `lucide-react` | `^0.475.0` | Consistent UI iconography |

### 2.3 Backend Dependencies (`server/package.json`)
| Package | Version | Purpose |
|---|---|---|
| `express` | `^4.21.2` | REST API framework |
| `mongoose` | `^8.9.5` | MongoDB Object Data Modeling (ODM), schemas, indexes |
| `mongodb-memory-server` | `^10.1.4` | Zero-config in-memory MongoDB for dev fallback & isolated tests |
| `jsonwebtoken` | `^9.0.2` | Stateless JWT authentication tokens |
| `bcryptjs` | `^3.0.2` | Password hashing (salted bcrypt, cost factor 10) |
| `zod` | `^3.24.2` | Strict schema-based request body validation |
| `helmet` | `^8.0.0` | Secure HTTP response headers |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing configured for frontend origin |
| `express-rate-limit` | `^7.5.0` | Brute-force & API abuse rate limiting |
| `morgan` | `^1.10.0` | HTTP request logging in development |
| `axios` | `^1.7.9` | Server-side HTTP calls to OSRM routing engine |
| `dotenv` | `^16.4.7` | Environment variable management |
| `vitest` / `supertest` | `^3.0.5` / `^7.0.0` | Automated API & business-rule integration testing |

### 2.4 External Integrations
- **Map Tiles:** OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`) rendered via Leaflet.
- **Road Routing Service:** OSRM-compatible HTTP API (`https://router.project-osrm.org`, `/table/v1/driving/` and `/route/v1/driving/`).

---

## 3. System Architecture

ReCircuit follows a clean **Three-Layer Architecture**:

1. **Presentation Layer (Frontend SPA - `client/`):**
   - Built with React + Vite + Tailwind CSS.
   - Manages auth state (`AuthContext`) and notification polling (`NotificationContext`).
   - Protects routes by user role (`ProtectedRoute`).
   - Communicates exclusively via centralized Axios API modules (`client/src/api/`).
2. **Application & Business Logic Layer (Backend API - `server/`):**
   - **Routes (`server/src/routes/`):** Maps `/api/v1/*` endpoints and applies middleware (`authenticate`, `authorizeRoles`, `requireVerifiedCenter`, `validate`, `authLimiter`).
   - **Controllers (`server/src/controllers/`):** Parses HTTP inputs, delegates to services, formats uniform JSON responses.
   - **Services (`server/src/services/`):** Encapsulates business rules, status state machine transitions, geospatial queries, OSRM routing heuristic, MongoDB aggregations, notifications, and audit logging.
   - **Validators & Middleware (`server/src/validators/`, `server/src/middleware/`):** Enforces Zod schemas, error normalization (`AppError` subclasses), Helmet, CORS, and rate limits.
3. **Persistence & External Layer:**
   - **MongoDB (`server/src/models/`):** 6 collections with `2dsphere` and compound indexes.
   - **OSRM API (`routingService.js`):** Computes road distance matrices and full GeoJSON LineString route geometries (never exposed directly to client).

### 3.1 Security Architecture
- **Password Hashing:** `bcryptjs` with salt rounds = 10; `toJSON` transform strips `passwordHash` and `__v` from all User responses.
- **Public Registration Guard:** `POST /api/v1/auth/register` validates role strictly via Zod `z.enum(['citizen', 'center'])` and also explicitly rejects `role === 'admin'` in `authService.js`.
- **Authentication & RBAC:** `authenticate` verifies Bearer JWT and checks `user.isActive`; `authorizeRoles(...roles)` enforces role boundaries; `requireVerifiedCenter` ensures unverified or inactive centers cannot accept pickups or optimize routes.
- **Object-Level Access Control:**
  - Citizens can only view or cancel their own pickup requests (`pickup.citizenId === req.user._id`).
  - Centers can only modify pickups and batches belonging to their own `centerId`.
  - Users can only read/mark their own notifications (`{ _id, userId }`).
- **Rate Limiting:**
  - `authLimiter`: max 50 requests per 15-minute window on `/auth/register` and `/auth/login`.
  - `apiLimiter`: max 300 requests per 15-minute window across `/api`.
- **Audit Redaction:** `auditService.js` recursively redacts sensitive keys (`password`, `passwordHash`, `token`, `jwt`, `secret`) before writing immutable `AuditLog` documents.

---

## 4. Complete Project Structure

### 4.1 Backend Structure (`server/src/`)
- **Config:** `config/env.js` (env validation & defaults), `config/db.js` (MongoDB connection + automatic `MongoMemoryServer` fallback in non-production).
- **Models:** `models/User.js`, `models/Center.js`, `models/PickupRequest.js`, `models/PickupBatch.js`, `models/Notification.js`, `models/AuditLog.js`.
- **Middleware:** `middleware/auth.js`, `middleware/validate.js`, `middleware/rateLimiter.js`, `middleware/errorHandler.js`.
- **Validators:** `validators/schemas.js` (Zod schemas for auth, centers, pickups, batches, verification).
- **Services:** `services/authService.js`, `services/centerService.js`, `services/pickupService.js`, `services/batchService.js`, `services/routingService.js`, `services/analyticsService.js`, `services/notificationService.js`, `services/auditService.js`.
- **Controllers:** `controllers/authController.js`, `controllers/centerController.js`, `controllers/pickupController.js`, `controllers/batchController.js`, `controllers/analyticsController.js`, `controllers/notificationController.js`, `controllers/adminController.js`.
- **Routes:** `routes/index.js`, `authRoutes.js`, `centerRoutes.js`, `pickupRoutes.js`, `centerPickupRoutes.js`, `batchRoutes.js`, `analyticsRoutes.js`, `notificationRoutes.js`, `adminRoutes.js`.
- **Utilities & Scripts:** `utils/errors.js`, `utils/geo.js`, `utils/jwt.js`, `scripts/seed.js`, `app.js`, `server.js`.
- **Tests (`server/tests/`):** `setup.js`, `auth.test.js`, `centers.test.js`, `pickups.test.js`, `batches_routing.test.js`, `analytics.test.js`.

### 4.2 Frontend Structure (`client/src/`)
- **API Clients (`api/`):** `axios.js`, `authApi.js`, `centerApi.js`, `pickupApi.js`, `batchApi.js`, `analyticsApi.js`, `notificationApi.js`, `adminApi.js`.
- **Context & Routing:** `context/AuthContext.jsx`, `context/NotificationContext.jsx`, `context/ThemeContext.jsx` (site-wide Light/Dark mode toggle with `localStorage` persistence), `routes/AppRoutes.jsx`, `routes/ProtectedRoute.jsx`, `utils/roleLabels.js` (`Resident Pickup Portal`, `Collection Center Portal`, `Platform Admin Portal`).
- **Layouts & Shell:** `layouts/PublicLayout.jsx`, `layouts/DashboardLayout.jsx`, `components/layout/Navbar.jsx` (with Sun/Moon theme toggle & notification bell), `Sidebar.jsx`, `Footer.jsx`.
- **Reusable Components:** `common/Alert.jsx`, `EmptyState.jsx`, `LoadingSpinner.jsx`, `Modal.jsx`, `StatusBadge.jsx`; `charts/AnalyticsCharts.jsx` (redesigned interactive Donut chart with center KPI, rounded arcs, custom tooltip, and progress-bar breakdown + dark-mode-aware Bar & Area charts); `maps/CenterMap.jsx`, `RouteMap.jsx`, `LocationPickerMap.jsx`, `mapIcons.js`.
- **Pages:**
  - `pages/public/`: `HomePage.jsx`, `CentersPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `NotFoundPage.jsx`
  - `pages/citizen/`: `CitizenDashboard.jsx`, `NewPickupPage.jsx`, `MyPickupsPage.jsx`
  - `pages/center/`: `CenterDashboard.jsx`, `CenterPickupsPage.jsx`, `BatchesPage.jsx`, `BatchDetailPage.jsx`, `CenterProfilePage.jsx`
  - `pages/admin/`: `AdminDashboard.jsx`, `AdminCentersPage.jsx`, `AdminUsersPage.jsx`, `AdminPickupsPage.jsx`, `AdminAuditLogsPage.jsx`, `AdminDatabasePage.jsx`

---

## 5. Database Design (MongoDB Collections & Schemas)

### 5.1 Collections Overview
1. **`User`**: `name` (2–100 chars), `email` (unique, lowercase), `passwordHash`, `role` (`citizen` | `center` | `admin`), `phone`, `centerId` (ref `Center`), `isActive`, `timestamps`.
2. **`Center`**: `name` (max 150), `ownerUserId` (ref `User`), `address` (`street`, `city`, `state`, `postalCode`, `country`, `formatted`), `location` (GeoJSON `Point` `[longitude, latitude]`), `acceptedCategories` (`[String]`), `verificationStatus` (`pending` | `verified` | `rejected`), `verificationNotes`, `isActive`, `contactPhone`, `serviceRadiusKm` (1–500, default 25), `timestamps`.
   - **Indexes:** `{ location: '2dsphere' }`, `{ verificationStatus: 1, isActive: 1 }`, `{ ownerUserId: 1 }`.
3. **`PickupRequest`**: `citizenId` (ref `User`), `centerId` (ref `Center`), `items` (`[{ category, quantity >= 1, estimatedWeightKg >= 0.01 }]`), `pickupLocation` (`address` + GeoJSON `Point`), `preferredDate`, `status` (7-state enum), `batchId` (ref `PickupBatch`), `actualWeightKg` (>= 0), `notes` (max 500), `statusHistory` (`[{ status, changedBy, note, changedAt }]`), `timestamps`.
   - **Indexes:** `{ status: 1, centerId: 1 }`, `{ citizenId: 1, createdAt: -1 }`, `{ centerId: 1, createdAt: -1 }`, `{ batchId: 1 }`.
4. **`PickupBatch`**: `name`, `centerId` (ref `Center`), `requestIds` (`[ref PickupRequest]`), `status` (`draft` | `planned` | `in_progress` | `completed` | `cancelled`), `scheduledAt`, `routeProvider`, `orderedRequestIds` (`[ref PickupRequest]`), `routeDistanceMeters`, `routeDurationSeconds`, `originalDistanceMeters`, `originalDurationSeconds`, `reductionPercent`, `routeGeometry` (GeoJSON `LineString`), `routeGeneratedAt`, `completedAt`, `notes`, `timestamps`.
   - **Indexes:** `{ centerId: 1, status: 1 }`, `{ centerId: 1, createdAt: -1 }`.
5. **`Notification`**: `userId` (ref `User`), `type` (13 enum types covering request, batch, center, and system events), `title`, `message` (max 500), `relatedRequestId` (ref `PickupRequest`), `readAt`, `createdAt`.
   - **Indexes:** `{ userId: 1, readAt: 1, createdAt: -1 }`.
6. **`AuditLog`**: `actorUserId` (ref `User`), `action`, `entityType`, `entityId`, `previousValue`, `newValue`, `ipAddress`, `createdAt`.
   - **Indexes:** `{ entityType: 1, entityId: 1, createdAt: -1 }`.

### 5.2 PickupRequest State Machine (Server-Side Enforced)
Valid transitions defined in `ALLOWED_STATUS_TRANSITIONS`:
- `pending` → `accepted`, `rejected`, `cancelled`
- `accepted` → `scheduled`, `rejected`, `cancelled`
- `scheduled` → `collected`, `cancelled`
- `collected` → `processed`
- `processed`, `rejected`, `cancelled` → terminal states (no further transitions)

Invalid jumps (e.g., `pending` → `processed`) are rejected with HTTP `422 Unprocessable Entity` (`INVALID_PICKUP_STATE`).

---

## 6. Core Algorithms & Route Optimization Logic

### 6.1 Geospatial Center Discovery (`centerService.findNearbyCenters`)
Uses MongoDB's `$geoNear` aggregation stage on the `2dsphere` index with `spherical: true`, filtering strictly for `{ verificationStatus: 'verified', isActive: true }`, optional category match, and `maxDistance` (default 50 km). Returns centers sorted by ascending road/spherical distance (`distanceMeters`, `distanceKm`).

### 6.2 Road-Route Optimization (`routingService.js`)
Triggered via `POST /api/v1/batches/:id/optimize-route` (authorized center owner only):
1. **Load & Validate:** Server loads the depot `Center` coordinates (`index 0`) and all assigned `PickupRequest` stop coordinates (`indices 1..N`) from MongoDB; validates every `[lon, lat]` pair via `isValidCoordinate`.
2. **Distance Matrix Acquisition:** Calls OSRM Table API (`/table/v1/driving/{coords}?annotations=distance,duration`) with a 7-second timeout.
   - *Resilient Fallback:* If OSRM is unreachable or rate-limited, `computeGeodesicMatrix()` computes Haversine great-circle distances multiplied by an urban road circuity factor of **1.35** at an average urban speed of **8.33 m/s (~30 km/h)**, and attaches a transparent warning (`geodesic-fallback`).
3. **Nearest-Neighbor Heuristic (`nearestNeighborOptimization`):**
   - Starts at depot (`0`).
   - Repeatedly visits the closest unvisited stop (`1..N`) based on road-network matrix cost.
   - Returns to depot (`0`) after visiting all stops.
   - *Transparency Note:* Explicitly documented as a practical nearest-neighbor TSP heuristic rather than a guaranteed globally optimal solution.
4. **Geometry & Performance Comparison:**
   - Requests full GeoJSON `LineString` road geometry from OSRM Route API (`/route/v1/driving/...?overview=full&geometries=geojson`) for both the **original stop order** and the **optimized stop order**.
   - Calculates distance reduction percentage:
     `reductionPercent = ((originalDistance - suggestedDistance) / originalDistance) * 100`
   - Persists `orderedRequestIds`, `routeDistanceMeters`, `routeDurationSeconds`, `originalDistanceMeters`, `originalDurationSeconds`, `reductionPercent`, `routeGeometry`, `routeProvider`, and `routeGeneratedAt` on `PickupBatch`.

---

## 7. Complete REST API Endpoints (`/api/v1`)

| Module | Method & Endpoint | Access / Role | Purpose |
|---|---|---|---|
| **Health** | `GET /health` | Public | API health & timestamp check |
| **Auth** | `POST /auth/register` | Public (Rate-limited) | Register `citizen` or `center` user |
| **Auth** | `POST /auth/login` | Public (Rate-limited) | Authenticate & issue JWT |
| **Auth** | `POST /auth/logout` | Public | Logout confirmation |
| **Auth** | `GET /auth/me` | Authenticated | Current user + linked center profile |
| **Centers** | `GET /centers` | Public | Paginated verified & active centers |
| **Centers** | `GET /centers/nearby` | Public | Geospatial `$geoNear` search |
| **Centers** | `GET /centers/:id` | Public (verified) / Owner or Admin | Single center detail |
| **Centers** | `POST /centers` | `center`, `admin` | Create facility profile (`pending`) |
| **Centers** | `PATCH /centers/:id` | Center Owner, `admin` | Update facility profile (blocks self-verify) |
| **Citizen Pickups** | `POST /pickups` | `citizen`, `admin` | Submit pickup request |
| **Citizen Pickups** | `GET /pickups/my` | `citizen`, `admin` | Citizen's paginated requests |
| **Citizen Pickups** | `GET /pickups/:id` | Owner Citizen / Assigned Center / `admin` | Request details + status history |
| **Citizen Pickups** | `PATCH /pickups/:id/cancel` | Creator Citizen, `admin` | Cancel eligible request |
| **Center Pickups** | `GET /center/pickups` | Verified Center, `admin` | List facility requests (`unassignedOnly` filter) |
| **Center Pickups** | `PATCH /center/pickups/:id/status` | Verified Center, `admin` | Transition status & record `actualWeightKg` |
| **Batches** | `POST /batches` | Verified Center, `admin` | Create batch from eligible requests |
| **Batches** | `GET /batches` | Verified Center, `admin` | List facility batches |
| **Batches** | `GET /batches/:id` | Center Owner, `admin` | Batch detail with ordered stops & geometry |
| **Batches** | `PATCH /batches/:id/requests` | Verified Center, `admin` | Update batch stops & reset old route |
| **Batches** | `POST /batches/:id/optimize-route` | Verified Center, `admin` | Run OSRM road optimization & comparison |
| **Batches** | `POST /batches/:id/start` | Verified Center, `admin` | Start batch (`in_progress`) |
| **Batches** | `POST /batches/:id/complete` | Verified Center, `admin` | Complete batch (`completed`) |
| **Analytics** | `GET /analytics/citizen` | `citizen`, `admin` | Citizen metrics & category chart data |
| **Analytics** | `GET /analytics/center` | `center`, `admin` | Facility trends, status & weight metrics |
| **Analytics** | `GET /analytics/admin` | `admin` | Platform-wide KPIs & distributions |
| **Notifications** | `GET /notifications` | Authenticated | List user's notifications + unread count |
| **Notifications** | `PATCH /notifications/:id/read` | Authenticated | Mark one notification read |
| **Notifications** | `PATCH /notifications/read-all` | Authenticated | Mark all notifications read |
| **Admin** | `GET /admin/centers` | `admin` | List all centers (all verification states) |
| **Admin** | `PATCH /admin/centers/:id/verify` | `admin` | Approve (`verified`) or reject (`rejected`) |
| **Admin** | `GET /admin/users` | `admin` | Paginated user directory with search/role filter |
| **Admin** | `GET /admin/pickups` | `admin` | Global pickup requests table |
| **Admin** | `GET /admin/audit-logs` | `admin` | Immutable system audit ledger |
| **Admin DB** | `GET /admin/db/overview` | `admin` | Live MongoDB stats & collection counts |
| **Admin DB** | `GET /admin/db/collection/:name` | `admin` | Live sanitized JSON documents per collection |

---

## 8. Demonstration Seed Data (`server/scripts/seed.js`)

Auto-seeds when the database is empty or on running `npm run seed` (using **New Delhi, India** coordinates and an **Indian Cricket Players** user roster for coherent map visualization):
- **17 Demo User Accounts** (Password: `Password123!`):
  - Platform Admin: `MS Dhoni` (`admin@recircuit.in`)
  - 10 Collection Center Operators: `Virat Kohli` (`greenvalley@recircuit.in`), `Rohit Sharma` (`ecotask@recircuit.in`), `Jasprit Bumrah` (`yamuna@recircuit.in`), `Yuvraj Singh`, `Suresh Raina`, `Gautam Gambhir`, `Virender Sehwag`, `Zaheer Khan`, `Harbhajan Singh`, `Anil Kumble`
  - 6 Residents: `Sachin Tendulkar` (`resident@recircuit.in`), `Hardik Pandya`, `Ravindra Jadeja`, `KL Rahul`, `Rishabh Pant`, `Shubman Gill`
- **10 Collection Centers in New Delhi (6 Verified, 3 Pending Approval, 1 Rejected):**
  - Verified: `Delhi GreenValley E-Waste Hub` (Connaught Place), `Indraprastha Circular Logistics Depot` (Okhla Phase III), `Yamuna Clean Tech Refurbishers` (Karol Bagh), `Dwarka EcoRecovery & Recycling Center` (Dwarka), `Rohini Green Circuit Facility` (Rohini), `Patparganj E-Waste Processing Unit` (Patparganj)
  - Pending Approval: `Najafgarh Circular Tech Hub`, `Vasant Kunj Responsible E-Recyclers`, `Pitampura Digital Scrap Recovery`
  - Rejected: `Shahdara Metro Electronics Depot`
- **32 Pickup Requests across New Delhi:** 5–7 requests per resident spanning `pending`, `accepted`, `scheduled`, `collected`, `processed`, and `rejected` states (including historical multi-month pickups for trend charts).
- **7 Pickup Batches (5 at Center 1, 2 at Center 2):** `New Delhi Central & South Circuit` (`planned`), `Lutyens & Chanakyapuri Morning Run` (`planned`), `South Delhi Residential Drive` (`in_progress`), `Connaught Place Commercial Loop` (`completed`), `Greater Kailash II & Saket Staging` (`draft`), `Okhla & Lajpat Nagar Circuit` (`planned`), `Nehru Place IT Park Recovery` (`completed`).
- **Notifications & Audit Logs:** Pre-populated for immediate dashboard inspection.

---

## 9. Automated Testing & Verification Results

Backend integration tests run with **Vitest + Supertest + `mongodb-memory-server`** (sequential execution via `fileParallelism: false` in `server/vitest.config.js`):

| Test Suite File | Tests | Verified Rules & Boundaries |
|---|---|---|
| `tests/auth.test.js` | 5 passed | Citizen registration + JWT issuance; `passwordHash` omitted; rejects `admin` self-registration (`400`); rejects duplicate email (`409`); valid/invalid login (`200`/`401`); blocks citizen from admin routes (`403`) |
| `tests/centers.test.js` | 3 passed | Excludes `pending` centers from public search; rejects invalid GeoJSON coordinates (`400`); admin verifies pending center and exposes it publicly |
| `tests/pickups.test.js` | 5 passed | Creates valid `pending` pickup with history; rejects negative quantity/weight (`400`); blocks cross-citizen reading (`403`); enforces state machine (`pending` → `processed` blocked with `422`); blocks cross-center modification (`403`) |
| `tests/batches_routing.test.js` | 3 passed | Creates batch and updates requests to `scheduled`; prevents duplicate active batch assignment (`400`); runs route optimization storing ordered stops, distance, geometry, and `reductionPercent` |
| `tests/analytics.test.js` | 2 passed | Verifies citizen aggregate totals & `actualWeightKg` (`15.5 kg`); verifies admin global user/center/pickup/weight metrics |

- **Total Backend Automated Tests:** **5 test files passed, 18/18 tests passed** (verified in `11.59s`).
- **Frontend Production Build (`npm run build`):** Vite `v6.4.5` transformed **2,367 modules** and compiled `dist/` cleanly in `4.30s` (with site-wide Dark Mode & redesigned charts).
- **Live Connectivity Verified:** Verified `GET /api/v1/health` (`200`), `GET /api/v1/centers` via Vite proxy (`200`), `GET /login` (`200`), `POST /api/v1/auth/login` (`200`), and `GET /api/v1/admin/db/overview` (`200`).

---

## 10. Environment, Run & Deployment Configuration

### 10.1 Environment Variables
- **Backend (`server/.env`):** `NODE_ENV=development`, `PORT=5001`, `MONGODB_URI=mongodb://localhost:27017/recircuit`, `JWT_SECRET`, `CLIENT_URL=http://localhost:5173`, `ROUTING_PROVIDER=osrm`, `OSRM_BASE_URL=https://router.project-osrm.org`, `USE_IN_MEMORY_DB=true`.
- **Frontend (`client/.env`):** `VITE_API_BASE_URL=http://localhost:5001/api/v1`.

### 10.2 Execution Workflows
- **VS Code (`ReCircuit-VSCode/`):** Open folder `ReCircuit-VSCode`, press `F5` (`🚀 ReCircuit: Run Full Stack (Backend + Frontend)`), press `Shift+F5` or `npm run stop` to stop.
- **Root CLI:** `npm run install:all`, `npm run dev`, `npm run seed`, `npm test`, `npm run build`, `npm run stop`.
- **macOS One-Click Launchers (Root `Mern/`):** `Run_ReCircuit.command`, `View_Database.command`, `Stop_ReCircuit.command`.

### 10.3 Production Deployment Targets
- **Frontend:** Vercel (`client/vercel.json` SPA rewrite configured) or Netlify.
- **Backend:** Render / Railway / Fly.io (`NODE_ENV=production`, `USE_IN_MEMORY_DB=false`).
- **Database:** MongoDB Atlas (automatic `2dsphere` index creation via Mongoose).

---

## 11. Limitations & Future Enhancements

### 11.1 Known Limitations
- Public OSRM demo server (`router.project-osrm.org`) is subject to fair-use rate limits; production usage should self-host OSRM (`osrm-routed`) via Docker.
- Nearest-neighbor routing is a greedy heuristic, not a globally optimal exact TSP solver.
- Platform center verification indicates internal administrative vetting and does not replace statutory environmental permits.

### 11.2 Future Enhancements
- Real-time notifications and live driver status updates via Socket.IO.
- Email/SMS alerts via SendGrid/Twilio.
- Signed QR-code digital recycling receipts.
- Multi-vehicle fleet optimization with weight/volume capacity constraints.
- Carefully cited, empirical carbon-offset calculations.
