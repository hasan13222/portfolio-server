import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";
import { seedOwner } from "./helpers/auth";

const creds = { name: "Admin", email: "admin@example.com", password: "s3cret!", phone: "0100" };

describe("POST /api/auth/register", () => {
  let auth: string;
  beforeEach(async () => {
    auth = await seedOwner();
  });
  const register = (body: Record<string, unknown> = creds) =>
    request(app).post("/api/auth/register").set("Authorization", auth).send(body);

  it("needs a token, so strangers can't create accounts", async () => {
    const res = await request(app).post("/api/auth/register").send(creds);
    expect(res.status).toBe(401);
  });

  it("creates a user with role 'user'", async () => {
    const res = await register({ ...creds, role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ email: creds.email, role: "user" });
  });

  it("rejects a duplicate email", async () => {
    await register();
    const res = await register({ ...creds, phone: "0200" });
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });

  it("does not return the password hash", async () => {
    const res = await register();
    expect(res.body.data).not.toHaveProperty("password");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    const auth = await seedOwner();
    await request(app).post("/api/auth/register").set("Authorization", auth).send(creds);
  });
  const login = (body: object) => request(app).post("/api/auth/login").send(body);

  it("returns a JWT carrying email and role", async () => {
    const res = await login({ email: creds.email, password: creds.password });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, message: "User Logged In successfully" });
    const payload = jwt.verify(res.body.token, "test-secret") as jwt.JwtPayload;
    expect(payload).toMatchObject({ email: creds.email, role: "user" });
  });

  it("the returned token can write", async () => {
    const { body } = await login({ email: creds.email, password: creds.password });
    const res = await request(app)
      .post("/api/skills")
      .set("Authorization", `Bearer ${body.token}`)
      .send({ title: "Go", description: "lang", type: "backend" });
    expect(res.status).toBe(201);
  });

  it("404s for an unknown email", async () => {
    const res = await login({ email: "nobody@example.com", password: "x" });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("400s for a wrong password", async () => {
    const res = await login({ email: creds.email, password: "wrong" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Password not matched");
  });

  it("does not return the password hash", async () => {
    const res = await login({ email: creds.email, password: creds.password });
    expect(res.body.data).toMatchObject({ email: creds.email });
    expect(res.body.data).not.toHaveProperty("password");
  });
});
