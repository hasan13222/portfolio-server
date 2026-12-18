import { afterAll, afterEach, beforeAll } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// Set before src/app/config is imported. dotenv never overrides existing vars, so a local .env can't leak in.
process.env.NODE_ENV = "test";
process.env.SALT = "4";
process.env.ACCESS_TOKEN_SECRET_KEY = "test-secret";
process.env.ACCESS_TOKEN_EXPIRY_TIME = "1h";
// Contact mail: nodemailer is mocked in tests/contact.test.ts, so these never reach a real server.
process.env.SMTP_USER = "site@example.com";
process.env.SMTP_PASS = "app-password";
process.env.CONTACT_TO_EMAIL = "owner@example.com";
process.env.CONTACT_FROM_NAME = "Portfolio";
// Blank, so the developer's real .env (dotenv never overrides a set variable) can't leak into tests
// and no test can reach a real provider.
process.env.CHAT_MODEL = "";
process.env.GOOGLE_GENERATIVE_AI_API_KEY = "";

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
