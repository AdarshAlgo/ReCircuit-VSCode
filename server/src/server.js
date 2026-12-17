import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { config } from './config/env.js';
import { User } from './models/User.js';
import { seedDatabase } from '../scripts/seed.js';

let server;

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed initial demo dataset if database is empty
    try {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('[Startup] Empty database detected. Auto-seeding demonstration records...');
        await seedDatabase();
      }
    } catch (seedErr) {
      console.warn('[Startup] Auto-seed check note:', seedErr.message);
    }

    server = app.listen(config.port, () => {
      console.log(`===============================================`);
      console.log(` ReCircuit API Server running in [${config.env}] mode`);
      console.log(` Port: http://localhost:${config.port}`);
      console.log(` API Endpoint: http://localhost:${config.port}/api/v1`);
      console.log(` Routing Provider: ${config.routingProvider} (${config.osrmBaseUrl})`);
      console.log(`===============================================`);
    });
  } catch (err) {
    console.error('[Server Fatal] Failed to start application:', err.message);
    process.exit(1);
  }
};

const handleShutdown = async (signal) => {
  console.log(`\n[Server] Received ${signal}. Gracefully shutting down...`);
  if (server) {
    server.close(async () => {
      console.log('[Server] HTTP server closed');
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

startServer();
