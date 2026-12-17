# ReCircuit Testing & Quality Assurance Documentation

ReCircuit includes an automated backend test suite built with **Vitest**, **Supertest**, and **mongodb-memory-server**. Tests execute against an isolated, in-memory MongoDB replica, validating critical security boundaries, access controls, geospatial filtering, status state machines, and route optimization.

---

## 1. Test Architecture

- **Test Runner:** Vitest (`vitest run`)
- **HTTP Assertion Library:** Supertest
- **Database Engine:** `mongodb-memory-server` (Zero external database dependency for CI and local verification)
- **Execution Mode:** Sequential file execution (`fileParallelism: false`) to avoid concurrent binary download collisions and lock contention.

---

## 2. Test Execution Commands

Run tests from the project root:
```bash
npm test
```

Or from the server directory:
```bash
cd server
npm test
```

---

## 3. Test Suites & Coverage Areas

### 3.1 Authentication & Authorization (`server/tests/auth.test.js`)
- **Registration Success:** Validates account creation, JWT issuance, default role assignment, and verifies that `passwordHash` is omitted from JSON responses.
- **Admin Privilege Escalation Prevention:** Verifies that public registration endpoints strictly reject attempts to register with role `admin`.
- **Unique Email Enforcement:** Verifies that attempting to register with an existing email returns HTTP `409 Conflict`.
- **Credential Verification:** Validates correct password verification via bcrypt and rejects incorrect passwords with HTTP `401 Unauthorized`.
- **Role-Based Security Boundary:** Verifies that non-admin users (citizens) attempting to query `/api/v1/admin/users` receive HTTP `403 Forbidden`.

### 3.2 Center Management & Geospatial Discovery (`server/tests/centers.test.js`)
- **Verification Status Filtering:** Verifies that unverified centers (`pending` or `rejected`) are completely excluded from public center discovery endpoints.
- **Coordinate Validation:** Confirms that invalid GeoJSON coordinates (e.g. longitude < -180 or > 180) are rejected by Zod validators with HTTP `400 Bad Request`.
- **Administrative Verification Workflow:** Validates that platform administrators can approve a pending center, and confirms that the newly verified facility immediately becomes visible in public search.

### 3.3 Pickup Request Lifecycle & State Machine (`server/tests/pickups.test.js`)
- **Request Creation:** Confirms valid pickup creation with items, address, and coordinates in `pending` initial state.
- **Input Validation:** Confirms that negative item quantities and zero/negative estimated weights are rejected with HTTP `400`.
- **Object-Level Access Control:** Verifies that a citizen cannot inspect another citizen's pickup request by guessing or changing the ID parameter (returns HTTP `403 Forbidden`).
- **State Machine Enforcement:** Verifies that illegal state jumps (e.g., jumping directly from `pending` to `processed`) are blocked with HTTP `422 Unprocessable Entity` (`INVALID_PICKUP_STATE`).
- **Cross-Facility Boundary:** Verifies that a collection center operator cannot accept or alter requests assigned to a different facility.

### 3.4 Pickup Batching & Road-Route Optimization (`server/tests/batches_routing.test.js`)
- **Batch Creation & Status Synchronization:** Verifies that creating a batch groups accepted requests, links `batchId`, and automatically transitions request statuses to `scheduled`.
- **Duplicate Assignment Guard:** Verifies that requests already assigned to an active batch cannot be assigned into another active batch.
- **Road Route Optimization:** Validates nearest-neighbor round-trip tour calculation from depot, returns ordered request IDs, road geometry polyline, travel durations, and validates distance reduction calculations.

### 3.5 Analytics & Verifiable Impact Metrics (`server/tests/analytics.test.js`)
- **Citizen Analytics Accuracy:** Verifies that aggregate counts and recorded weights (`actualWeightKg`) match underlying database records.
- **Tenant Isolation:** Verifies that one citizen's metrics do not include another citizen's data.
- **Platform Global Analytics:** Verifies platform-wide admin metrics (total users, verified centers, dispatches, and material tonnage).

---

## 4. Verification Execution Log

```text
 RUN  v3.2.7 /Users/adarshkatiyar/Desktop/AntigravityV2Projects/Mern/server

 ✓ tests/centers.test.js (3 tests) 2085ms
 ✓ tests/batches_routing.test.js (3 tests) 2120ms
 ✓ tests/auth.test.js (5 tests) 990ms
 ✓ tests/pickups.test.js (5 tests) 934ms
 ✓ tests/analytics.test.js (2 tests) 757ms

 Test Files  5 passed (5)
      Tests  18 passed (18)
   Duration  8.56s
```
