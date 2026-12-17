import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredVars = ['JWT_SECRET'];

for (const varName of requiredVars) {
  if (!process.env[varName]) {
    console.error(`[CONFIG ERROR] Missing required environment variable: ${varName}`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5001', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/recircuit',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_key_recircuit_fallback',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  routingProvider: process.env.ROUTING_PROVIDER || 'osrm',
  osrmBaseUrl: (process.env.OSRM_BASE_URL || 'https://router.project-osrm.org').replace(/\/$/, ''),
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true' || process.env.NODE_ENV === 'test',
};
