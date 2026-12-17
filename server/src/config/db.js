import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { config } from './env.js';

let mongod = null;

export const connectDB = async () => {
  let uri = config.mongoUri;

  if (config.useInMemoryDb) {
    try {
      mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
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
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`[Database Error] Failed to connect to ${uri}: ${err.message}`);

    // If local mongo is not running and we are not in production, attempt MongoMemoryServer fallback
    if (config.env !== 'production' && !mongod) {
      console.log('[Database] Attempting automatic in-memory fallback for local development...');
      try {
        mongod = await MongoMemoryServer.create();
        const memUri = mongod.getUri();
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
