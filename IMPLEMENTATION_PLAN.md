# ReCircuit Implementation Plan
**Platform:** MERN-Based E-Waste Collection and Recycling Optimization Platform  
**Target:** Production-grade full-stack web application with route optimization, geospatial center locator, multi-role dashboards, and verifiable analytics.

---

## 1. Architecture Overview
ReCircuit follows a clean three-layer architecture:
- **Client (Frontend):** React (Vite) + Tailwind CSS + React Router + Leaflet / React Leaflet + Recharts + Lucide Icons + Axios.
- **Server (Backend):** Node.js + Express.js + Mongoose + JWT Auth (bcryptjs) + Express-Validator / Zod + Helmet + CORS + Morgan + Rate Limiting.
- **Data & Integrations:** MongoDB (with 2dsphere geospatial indexing), OSRM road-routing API integration with nearest-neighbor optimization fallback and comparable route metrics.

---

## 2. Implementation Phases & Modules

### Phase 1 — Project Foundation & Setup
- [x] Inspect workspace and environment (Node v25, npm v11).
- [ ] Initialize Root, Backend (`server`), and Frontend (`client`) structures.
- [ ] Backend core setup: Express, MongoDB connection with in-memory fallback for immediate zero-config execution and testing, security middleware (Helmet, CORS, Rate Limit), error handlers.
- [ ] Implement Mongoose models (User, Center, PickupRequest, PickupBatch, Notification, AuditLog).
- [ ] Authentication system: JWT token handling, bcrypt hashing, role authorization middleware (`authenticate`, `authorizeRoles`, `requireVerifiedCenter`).
- [ ] Client setup: Vite + React + Tailwind CSS + Lucide + Leaflet + Recharts.
- [ ] Frontend shell: Auth context, responsive Navbar, Sidebar, Footer, Role-based route guards.

### Phase 2 — Core Business Workflows & Data APIs
- [ ] Center onboarding and management APIs (`/api/v1/centers`, `/api/v1/centers/nearby`, geospatial queries).
- [ ] Public Center Locator with Leaflet map, radius search, categories filter, and synced list.
- [ ] Pickup Request workflows:
  - Citizen request creation with category item picker, address, coordinates, and validation.
  - Citizen "My Pickups" view with real-time status timeline and cancellation.
  - Center "Pickup Management" view with status transition validation (`pending` -> `accepted`/`rejected` -> `scheduled` -> `collected` -> `processed`).
- [ ] In-app notification triggers and persistent audit logging on state transitions.

### Phase 3 — Pickup Batch Management & Road-Route Optimization
- [ ] Batch creation and stop assignment (`/api/v1/batches`).
- [ ] Route optimization service (`routingService.js`):
  - Coordinates validation.
  - OSRM public API integration with distance matrix / routing endpoints.
  - Road-distance nearest-neighbor heuristic starting and ending at the collection center depot.
  - Metrics comparison: original sequence vs suggested sequence, road distance reduction %, travel duration.
  - Graceful fallback and error reporting (no fabricated fake distances).
- [ ] Frontend Route Visualization:
  - Interactive Leaflet map showing center depot, ordered stops, route polyline geometry, and stop sequence badges.
  - Step-by-step route directions and performance comparison widget.

### Phase 4 — Administration, Verifications & Analytics
- [ ] Admin Module:
  - Center verification/rejection table and status toggles.
  - User and pickup overview with server-side pagination and filters.
  - System audit log inspector.
- [ ] Analytics Service:
  - Citizen statistics (total pickups, completed, categories, verifiable collected weight).
  - Center statistics (monthly trend, weight collected, status breakdown).
  - Admin platform-wide statistics and verified center metrics.
  - Recharts interactive visualizations (bar charts, area trends, category distributions).

### Phase 5 — Quality Assurance & Automated Testing
- [ ] Backend test suite with Vitest / Supertest:
  - Authentication (register, login, duplicate email rejection, role checks).
  - Center geospatial queries and verification filtering.
  - Pickup creation, ownership access control, and status transition rules.
  - Batch creation, stop deduplication, and route optimization logic.
  - Analytics aggregation accuracy.
- [ ] Frontend responsive testing and navigation check.

### Phase 6 — Seed Data, Documentation & Delivery
- [ ] Seed script (`server/scripts/seed.js`) generating realistic demo data:
  - 1 Admin (`admin@recircuit.org`)
  - 2 Center operators (`greenvalley@recircuit.org`, `ecotask@recircuit.org`)
  - 3+ Verified centers with coordinates in a coherent demo region (e.g. San Francisco / Bay Area or Bengaluru)
  - 1 Citizen (`citizen@recircuit.org`)
  - Multiple pickups across various states (`pending`, `accepted`, `scheduled`, `collected`)
  - Pre-configured pickup batch with stops ready for route optimization demo
  - Sample notifications and audit records.
- [ ] Documentation: `README.md`, `docs/API.md`, `docs/DATABASE.md`, `docs/TESTING.md`, `docs/DEPLOYMENT.md`.
- [ ] Verification of turnkey startup scripts.
