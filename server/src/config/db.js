import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { config } from './env.js';

let mongod = null;

const startInMemoryMongo = async () => {
  // In development (non-test), prefer fixed port 27017 so MongoDB Compass can connect reliably
  if (config.env !== 'test') {
    try {
      const server = await MongoMemoryServer.create({
        instance: { port: 27017, dbName: 'recircuit' },
      });
      return server;
    } catch (fixedPortErr) {
      console.warn('[Database] Port 27017 busy, starting in-memory MongoDB on dynamic port...');
    }
  }
  return MongoMemoryServer.create();
};

export const connectDB = async () => {
  let uri = config.mongoUri;

  if (config.useInMemoryDb) {
    try {
      mongod = await startInMemoryMongo();
      uri = mongod.getUri('recircuit');
      console.log(`[Database] Started in-memory MongoDB instance at ${uri}`);
    } catch (err) {
      console.warn('[Database] Failed to start MongoMemoryServer, falling back to configured URI:', err.message);
      uri = config.mongoUri;
    }
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}:${conn.connection.port} (db: ${conn.connection.name})`);
    return conn;
  } catch (err) {
    console.error(`[Database Error] Failed to connect to ${uri}: ${err.message}`);

    // If local mongo is not running and we are not in production, attempt MongoMemoryServer fallback
    if (config.env !== 'production' && !mongod) {
      console.log('[Database] Attempting automatic in-memory fallback for local development...');
      try {
        mongod = await startInMemoryMongo();
        const memUri = mongod.getUri('recircuit');
        const conn = await mongoose.connect(memUri);
        console.log(`[Database] Connected to fallback in-memory MongoDB at ${memUri}`);
        return conn;
      } catch (fallbackErr) {
        console.error('[Database] In-memory fallback failed:', fallbackErr.message);
      }
    }

    throw err;
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
      mongod = null;
    }
    console.log('[Database] MongoDB connection closed');
  } catch (err) {
    console.error('[Database] Error disconnecting:', err.message);
  }
};
