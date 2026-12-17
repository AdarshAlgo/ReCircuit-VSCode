# ReCircuit Database Architecture & Data Models

ReCircuit persists data using MongoDB with Mongoose ODM. It enforces strict schemas, validation rules, geospatial 2dsphere indexing, and relational references across 6 primary collections.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    USER ||--o| CENTER : "owns / operates"
    USER ||--o{ PICKUP_REQUEST : "submits (citizen)"
    CENTER ||--o{ PICKUP_REQUEST : "receives / manages"
    CENTER ||--o{ PICKUP_BATCH : "plans & executes"
    PICKUP_BATCH ||--o{ PICKUP_REQUEST : "contains stops"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "triggers actor action"
```

---

## 2. Collections Specification

### 2.1 User (`users`)
Stores platform accounts with role-based privileges.

| Field | Type | Rules & Constraints | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique document identifier |
| `name` | String | Required, trim, 2..100 chars | Citizen or representative full name |
| `email` | String | Required, unique, lowercase, trimmed | Normalized unique account email |
| `passwordHash` | String | Required | bcrypt-hashed password (cost 10) |
| `role` | String | Enum: `citizen`, `center`, `admin` | Default: `citizen` |
| `phone` | String | Optional, trim, max 20 chars | Primary contact phone |
| `centerId` | ObjectId (ref `Center`) | Optional, default null | Associated collection facility |
| `isActive` | Boolean | Default `true` | Account active status |
| `createdAt` | Date | Managed by `timestamps: true` | Account registration timestamp |
| `updatedAt` | Date | Managed by `timestamps: true` | Last profile update timestamp |

**Indexes:**
- `{ email: 1 }` (Unique)
- `{ role: 1 }`

---

### 2.2 Center (`centers`)
Represents physical e-waste recovery facilities, drop-off depots, and collection bases.

| Field | Type | Rules & Constraints | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Facility identifier |
| `name` | String | Required, trim, max 150 chars | Trade or legal name of facility |
| `ownerUserId` | ObjectId (ref `User`) | Required | Operator account managing this center |
| `address` | Object | Required structured object | `street`, `city`, `state`, `postalCode`, `country`, `formatted` |
| `location` | GeoJSON Point | Required `[longitude, latitude]` | Depot coordinates for road routing depot & map pin |
| `acceptedCategories` | Array of Strings | Required, min 1 category | Supported e-waste categories |
| `verificationStatus` | String | Enum: `pending`, `verified`, `rejected` | Default: `pending` |
| `verificationNotes` | String | Optional | Admin grounds for verification / rejection |
| `isActive` | Boolean | Default `true` | Operational status |
| `contactPhone` | String | Optional, trimmed | Facility telephone |
| `serviceRadiusKm` | Number | Min 1, Max 500, Default 25 | Maximum serviceable radius from depot |

**Indexes:**
- `{ location: "2dsphere" }` (Crucial for geospatial `$geoNear` radius discovery)
- `{ verificationStatus: 1, isActive: 1 }`
- `{ ownerUserId: 1 }`

---

### 2.3 PickupRequest (`pickuprequests`)
Represents an individual citizen's electronics collection request.

| Field | Type | Rules & Constraints | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique pickup reference |
| `citizenId` | ObjectId (ref `User`) | Required | Citizen requesting collection |
| `centerId` | ObjectId (ref `Center`) | Required | Assigned collection facility |
| `items` | Array of Objects | Min 1 item required | `{ category, quantity >= 1, estimatedWeightKg > 0 }` |
| `pickupLocation` | Object | Address + GeoJSON Point | Valid coordinates `[lon, lat]` and formatted address |
| `preferredDate` | Date | Required | Citizen preferred collection date |
| `status` | String | Controlled Enum (7 states) | `pending`, `accepted`, `rejected`, `scheduled`, `collected`, `processed`, `cancelled` |
| `batchId` | ObjectId (ref `PickupBatch`) | Optional, default null | Linked collection batch circuit |
| `actualWeightKg` | Number | Non-negative, default null | Measured scale weight upon collection |
| `notes` | String | Max 500 chars | Citizen access notes |
| `statusHistory` | Array of Objects | Audit trail | `{ status, changedBy (ref User), note, changedAt }` |

**Allowed Status Transitions:**
```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> accepted : Center accepts
    pending --> rejected : Center rejects
    pending --> cancelled : Citizen cancels
    accepted --> scheduled : Center batches
    accepted --> rejected : Center rejects
    accepted --> cancelled : Citizen cancels
    scheduled --> collected : Driver collects & weighs
    scheduled --> cancelled : Citizen cancels
    collected --> processed : Center recycles
    rejected --> [*]
    processed --> [*]
    cancelled --> [*]
```

**Indexes:**
- `{ status: 1, centerId: 1 }`
- `{ citizenId: 1, createdAt: -1 }`
- `{ centerId: 1, createdAt: -1 }`
- `{ batchId: 1 }`

---

### 2.4 PickupBatch (`pickupbatches`)
Groups accepted pickup requests into an organized collection circuit with road-route optimization metrics.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Batch primary key |
| `name` | String | Batch / route circuit label |
| `centerId` | ObjectId (ref `Center`) | Managing collection facility depot |
| `requestIds` | Array of ObjectIds (ref `PickupRequest`) | Unordered stops belonging to batch |
| `status` | String | Enum: `draft`, `planned`, `in_progress`, `completed`, `cancelled` |
| `scheduledAt` | Date | Planned execution date |
| `routeProvider` | String | Identifier (`osrm-route`, `osrm-table`, `geodesic-fallback`) |
| `orderedRequestIds` | Array of ObjectIds (ref `PickupRequest`) | Road-distance optimized sequence of stops |
| `routeDistanceMeters` | Number | Total road distance in meters (depot &rarr; stops &rarr; depot) |
| `routeDurationSeconds` | Number | Estimated driving duration in seconds |
| `originalDistanceMeters`| Number | Baseline distance before optimization |
| `originalDurationSeconds`| Number | Baseline duration before optimization |
| `reductionPercent` | Number | Distance savings percentage `((orig - opt) / orig) * 100` |
| `routeGeometry` | GeoJSON LineString / Mixed | Step polyline coordinates for Leaflet map |
| `routeGeneratedAt` | Date | Timestamp of route calculation |
| `completedAt` | Date | Circuit completion timestamp |

**Indexes:**
- `{ centerId: 1, status: 1 }`
- `{ centerId: 1, createdAt: -1 }`

---

### 2.5 Notification (`notifications`)
Persisted in-app user notifications for status changes.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Notification identifier |
| `userId` | ObjectId (ref `User`) | Recipient user |
| `type` | String | Enum: `REQUEST_CREATED`, `REQUEST_ACCEPTED`, `REQUEST_SCHEDULED`, `REQUEST_COLLECTED`, etc. |
| `title` | String | Notification subject |
| `message` | String | Descriptive notification body |
| `relatedRequestId` | ObjectId (ref `PickupRequest`) | Optional related request |
| `readAt` | Date | Null if unread, timestamp if read |
| `createdAt` | Date | Dispatch timestamp |

**Indexes:**
- `{ userId: 1, readAt: 1, createdAt: -1 }`

---

### 2.6 AuditLog (`auditlogs`)
Immutable system-level audit trail. Ordinary users cannot create, modify, or delete audit logs.

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Audit log identifier |
| `actorUserId` | ObjectId (ref `User`) | User who triggered the action |
| `action` | String | Action identifier (`AUTH_LOGIN`, `CENTER_VERIFIED`, `PICKUP_STATUS_UPDATED`, etc.) |
| `entityType` | String | Target entity (`User`, `Center`, `PickupRequest`, `PickupBatch`) |
| `entityId` | String | ID of modified entity |
| `previousValue` | Mixed | Sanitized state before modification |
| `newValue` | Mixed | Sanitized state after modification |
| `ipAddress` | String | Origin IP address |
| `createdAt` | Date | Event timestamp |

**Indexes:**
- `{ entityType: 1, entityId: 1, createdAt: -1 }`
- `{ actorUserId: 1, createdAt: -1 }`
