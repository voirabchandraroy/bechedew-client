import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

// Development-এ hot reload-এর সময় বারবার নতুন connection তৈরি এড়াতে
// client-টা global-এ রাখা হয়।
const globalForMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
};

export const mongoClient =
  globalForMongo._mongoClient ?? new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = mongoClient;
}

export const db = mongoClient.db();
