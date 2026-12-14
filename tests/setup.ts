import { afterAll, afterEach, beforeAll } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// Set before src/app/config is imported. dotenv never overrides existing vars, so a local .env can't leak in.
process.env.NODE_ENV = "test";
process.env.SALT = "4";
process.env.ACCESS_TOKEN_SECRET_KEY = "test-secret";
process.env.ACCESS_TOKEN_EXPIRY_TIME = "1h";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
