# Running ReCircuit in VS Code

This folder (`ReCircuit-VSCode`) is a standalone, pre-configured VS Code workspace with all frontend, backend, database, and routing connections wired together.

## 1. Open in VS Code
1. Open **Visual Studio Code**.
2. Go to **File → Open Folder...** and select **`ReCircuit-VSCode`** (do not open only the parent folder, so VS Code loads `.vscode/launch.json` directly).
   *(Alternatively, run `code ReCircuit-VSCode` from terminal, or open `ReCircuit.code-workspace`.)*

## 2. Start the Entire Project (`F5`)
1. Press **`F5`** (or open **Run and Debug** in the left sidebar → select **`🚀 ReCircuit: Run Full Stack (Backend + Frontend)`** → click the green Play button).
2. VS Code will automatically:
   - Start the **Express Backend API** on `http://localhost:5001` with the Node debugger attached.
   - Start the built-in zero-config **MongoDB (`USE_IN_MEMORY_DB=true`)** and auto-seed demo accounts, centers, pickups, and routes.
   - Start the **Vite React Frontend** on `http://localhost:5173`.
   - Open **`http://localhost:5173`** in your default browser automatically.

## 3. Stop Everything Cleanly
- Click the red **Stop (`Shift + F5`)** button in VS Code's floating debug toolbar (`stopAll: true` stops both Backend and Frontend together).
- Or run `npm run stop` in the VS Code Terminal (or **Terminal → Run Task... → `Stop Running Ports (5001 & 5173)`**).

## 4. Pre-Configured Connections Summary
| Connection | Configuration File | Endpoint / Value |
|---|---|---|
| **Database (Zero-Config)** | `server/.env` & `server/src/config/db.js` | `USE_IN_MEMORY_DB=true` (auto-seeds on empty DB; fallback to `MONGODB_URI` when disabled) |
| **Backend API Server** | `server/.env` & `server/src/server.js` | `http://localhost:5001/api/v1` |
| **CORS Origin** | `server/.env` & `server/src/app.js` | `CLIENT_URL=http://localhost:5173` |
| **Frontend API Client** | `client/.env` & `client/src/api/axios.js` | `VITE_API_BASE_URL=http://localhost:5001/api/v1` |
| **Vite Dev Proxy** | `client/vite.config.js` | `/api` → `http://localhost:5001` |
| **OSRM Road Routing** | `server/.env` & `server/src/services/routingService.js` | `https://router.project-osrm.org` (with geodesic fallback) |

## 5. Demo Accounts (Password: `Password123!`)
- **Platform Admin (MS Dhoni — Live DB Explorer at `/admin/database`):** `admin@recircuit.in`
- **Collection Center 1 (Virat Kohli — Connaught Place, New Delhi):** `greenvalley@recircuit.in`
- **Collection Center 2 (Rohit Sharma — Okhla Phase III, New Delhi):** `ecotask@recircuit.in`
- **Collection Center 3 (Jasprit Bumrah — Karol Bagh, New Delhi):** `yamuna@recircuit.in`
- **Resident Pickup Portal (Sachin Tendulkar):** `resident@recircuit.in`
