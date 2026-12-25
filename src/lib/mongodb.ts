import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

const mongoUri: string = uri;

type MongoGlobal = typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

const globalForMongo = globalThis as MongoGlobal;

async function connectWithRetry(): Promise<MongoClient> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const client = new MongoClient(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });

    try {
      await client.connect();
      await client.db().command({ ping: 1 });
      return client;
    } catch (error) {
      lastError = error;
      await client.close().catch(() => undefined);

      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }
  }

  throw lastError;
}

function getMongoClientPromise(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    globalForMongo._mongoClientPromise = connectWithRetry().catch((error) => {
      globalForMongo._mongoClientPromise = undefined;
      throw error;
    });
  }

  return globalForMongo._mongoClientPromise;
}

// During `next build`, page-data collection imports the auth module. Connecting
// there is unnecessary and can poison a warm serverless instance if the first
// connection attempt fails, so only connect when serving requests or scripts.
export const mongoClient =
  process.env.NEXT_PHASE === "phase-production-build"
    ? new MongoClient(mongoUri)
    : await getMongoClientPromise();

export const db = mongoClient.db();
