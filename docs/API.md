# ReCircuit API Documentation

All API routes are prefixed with `/api/v1`.  
Base URL in local development: `http://localhost:5000/api/v1`

---

## 1. Authentication Endpoints

### `POST /auth/register`
Registers a new user (Role restricted to `citizen` or `center`).
- **Access:** Public (Rate limited: 50 requests / 15 mins)
- **Request Body:**
  ```json
  {
    "name": "Smriti Mandhana",
    "email": "smriti@recircuit.in",
    "password": "Password123!",
    "phone": "+91-98110-18018",
    "role": "citizen"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Account registered successfully",
    "data": {
      "user": {
        "_id": "672...",
        "name": "Smriti Mandhana",
        "email": "smriti@recircuit.in",
        "role": "citizen",
        "phone": "+91-98110-18018",
        "isActive": true
      },
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### `POST /auth/login`
Authenticates a user and returns a signed JWT.
- **Access:** Public (Rate limited: 50 requests / 15 mins)
- **Request Body:**
  ```json
  {
    "email": "resident@recircuit.in",
    "password": "Password123!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "_id": "672...",
        "name": "Sachin Tendulkar",
        "email": "resident@recircuit.in",
        "role": "citizen"
      },
      "token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### `POST /auth/logout`
Terminates local session tokens.
- **Access:** Public
- **Response (200 OK):**
  ```json
  { "success": true, "message": "Logout successful" }
  ```

### `GET /auth/me`
Retrieves current authenticated user's profile and linked center profile if applicable.
- **Access:** Authenticated (Bearer Token)
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "_id": "672...",
        "name": "Sachin Tendulkar",
        "email": "resident@recircuit.in",
        "role": "citizen"
      }
    }
  }
  ```

---

## 2. Collection Centers Endpoints

### `GET /centers`
Lists verified and active collection centers with pagination and search.
- **Access:** Public
- **Query Parameters:**
  - `search` (string): Text filter for name, city, street, postal code.
  - `category` (string): Filter by accepted e-waste category.
  - `city` (string): Case-insensitive city filter.
  - `page` (number): Defaults to 1.
  - `limit` (number): Defaults to 20.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "centers": [
        {
          "_id": "672...",
          "name": "Delhi GreenValley E-Waste Hub",
          "address": {
            "street": "Block B, Connaught Place",
            "city": "New Delhi",
            "state": "Delhi",
            "postalCode": "110001"
          },
          "location": {
            "type": "Point",
            "coordinates": [77.2195, 28.6328]
          },
          "acceptedCategories": ["laptops", "smartphones", "batteries"],
          "verificationStatus": "verified",
          "serviceRadiusKm": 30
        }
      ],
      "pagination": { "total": 3, "page": 1, "limit": 20, "pages": 1 }
    }
  }
  ```

### `GET /centers/nearby`
Finds verified collection centers within a radius using MongoDB `$geoNear` 2dsphere indexing.
- **Access:** Public
- **Query Parameters:**
  - `longitude` (number, required): User GPS longitude.
  - `latitude` (number, required): User GPS latitude.
  - `maxDistanceKm` (number): Radius in km (defaults to 50 km).
  - `category` (string): Optional category filter.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "count": 2,
    "data": {
      "centers": [
        {
          "_id": "672...",
          "name": "Delhi GreenValley E-Waste Hub",
          "distanceMeters": 1840,
          "distanceKm": 1.84
        }
      ]
    }
  }
  ```

### `GET /centers/:id`
Retrieves center profile details.
- **Access:** Public for verified centers; Owner or Admin for unverified centers.

### `POST /centers`
Onboards a new collection facility (sets verification status to `pending`).
- **Access:** Authenticated (Role: `center`, `admin`)
- **Request Body:**
  ```json
  {
    "name": "Delhi EcoRecycle Center",
    "address": {
      "street": "Block B, Connaught Place",
      "city": "New Delhi",
      "state": "Delhi",
      "postalCode": "110001"
    },
    "location": {
      "type": "Point",
      "coordinates": [77.2195, 28.6328]
    },
    "acceptedCategories": ["laptops", "smartphones"],
    "contactPhone": "+91-98110-18018",
    "serviceRadiusKm": 25
  }
  ```

### `PATCH /centers/:id`
Updates center profile information.
- **Access:** Authenticated (Center Owner or Admin)

---

## 3. Pickup Requests Endpoints

### `POST /pickups`
Creates a doorstep pickup request.
- **Access:** Authenticated (Role: `citizen`, `admin`)
- **Request Body:**
  ```json
  {
    "centerId": "672...",
    "items": [
      { "category": "laptops", "quantity": 2, "estimatedWeightKg": 5.0 },
      { "category": "smartphones", "quantity": 1, "estimatedWeightKg": 0.3 }
    ],
    "pickupLocation": {
      "address": {
        "street": "24 Lodhi Road, Jor Bagh",
        "city": "New Delhi",
        "state": "Delhi",
        "postalCode": "110003"
      },
      "location": {
        "type": "Point",
        "coordinates": [77.2156, 28.5912]
      }
    },
    "preferredDate": "2026-12-20",
    "notes": "Please call at Jor Bagh gate"
  }
  ```

### `GET /pickups/my`
Retrieves paginated requests submitted by the authenticated citizen.
- **Access:** Authenticated (Role: `citizen`, `admin`)

### `GET /pickups/:id`
Retrieves details of a pickup request with access control enforcement.
- **Access:** Authenticated (Creator Citizen, Assigned Center, or Admin)

### `PATCH /pickups/:id/cancel`
Cancels a pickup request in eligible states (`pending`, `accepted`, `scheduled`).
- **Access:** Authenticated (Creator Citizen, Admin)

---

## 4. Collection Center Pickups Management

### `GET /center/pickups`
Lists all requests assigned to the authenticated operator's center.
- **Access:** Authenticated (Verified Center Operator, Admin)
- **Query Parameters:**
  - `status` (string): Filter by request state.
  - `unassignedOnly` (boolean): Returns accepted/scheduled requests without an active batch.

### `PATCH /center/pickups/:id/status`
Enforces state machine transitions.
- **Access:** Authenticated (Verified Center Operator, Admin)
- **Allowed Transitions:**
  - `pending` &rarr; `accepted`, `rejected`, `cancelled`
  - `accepted` &rarr; `scheduled`, `rejected`, `cancelled`
  - `scheduled` &rarr; `collected`, `cancelled`
  - `collected` &rarr; `processed`
- **Request Body:**
  ```json
  {
    "status": "collected",
    "actualWeightKg": 5.4,
    "note": "Weighed on facility truck scale"
  }
  ```

---

## 5. Pickup Batches & Road-Route Optimization

### `POST /batches`
Groups eligible accepted pickup requests into a new collection batch.
- **Access:** Authenticated (Verified Center Operator, Admin)
- **Request Body:**
  ```json
  {
    "name": "New Delhi Central Route",,
    "requestIds": ["672a...", "672b...", "672c..."],
    "scheduledAt": "2026-11-06"
  }
  ```

### `GET /batches`
Lists batches for the authenticated collection center.
- **Access:** Authenticated (Verified Center Operator, Admin)

### `GET /batches/:id`
Retrieves full batch details including ordered stop sequence and route geometry.
- **Access:** Authenticated (Center Owner, Admin)

### `POST /batches/:id/optimize-route`
Invokes the road-routing optimization engine.
- **Access:** Authenticated (Center Owner, Admin)
- **Workflow:**
  1. Loads depot coordinates and all assigned pickup stops from database.
  2. Solves TSP nearest-neighbor tour on distance matrix.
  3. Computes comparison between original sequence and optimized tour.
  4. Returns polyline road geometry, ordered stop IDs, total road distance, and duration estimates.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Route optimized successfully using road network calculations",
    "data": {
      "batchId": "672...",
      "status": "planned",
      "orderedRequestIds": ["672b...", "672c...", "672a..."],
      "routeDistanceMeters": 10420,
      "routeDurationSeconds": 1380,
      "originalDistanceMeters": 12850,
      "originalDurationSeconds": 1690,
      "reductionPercent": 18.91,
      "routeGeometry": {
        "type": "LineString",
        "coordinates": [[77.2195, 28.6328], ...]
      },
      "routeProvider": "osrm-route",
      "routeGeneratedAt": "2026-10-29T18:44:00.000Z"
    }
  }
  ```

### `POST /batches/:id/start`
Transitions batch status to `in_progress`.

### `POST /batches/:id/complete`
Marks batch as `completed` and records `completedAt`.

---

## 6. Analytics Endpoints

- `GET /analytics/citizen`: Computes user's total requests, status counts, category breakdown, and verifiable collected weight.
- `GET /analytics/center`: Computes facility dispatches, status breakdown, monthly trends, and collected tonnage.
- `GET /analytics/admin`: Aggregates nationwide platform metrics, verified facilities, and total material recovered.

---

## 7. Administration Endpoints

- `GET /admin/centers`: Paginated list of center applications.
- `PATCH /admin/centers/:id/verify`: Approves (`verified`) or rejects (`rejected`) a facility.
- `GET /admin/users`: User management directory with search and role filters.
- `GET /admin/pickups`: Platform-wide pickup ledger.
- `GET /admin/audit-logs`: Immutable system audit trail.
