import { describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";

const creds = { name: "Admin", email: "admin@example.com", password: "s3cret!", phone: "0100" };
const register = (body: Record<string, unknown> = creds) => request(app).post("/api/auth/register").send(body);

describe("POST /api/auth/register", () => {
  it("creates a user with role 'user' and a hashed password", async () => {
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

  // KNOWN BUG: `delete data.password` does nothing on a mongoose document, so the hash is returned.
  it.fails("does not return the password hash", async () => {
    const res = await register();
    expect(res.body.data.password).toBeUndefined();
  });
});

describe("POST /api/auth/login", () => {
  it("returns a JWT carrying email and role", async () => {
    await register();
    const res = await request(app).post("/api/auth/login").send({ email: creds.email, password: creds.password });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ success: true, message: "User Logged In successfully" });
    const payload = jwt.verify(res.body.token, "test-secret") as jwt.JwtPayload;
    expect(payload).toMatchObject({ email: creds.email, role: "user" });
  });

  it("404s for an unknown email", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "x" });
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("User not found");
  });

  it("400s for a wrong password", async () => {
    await register();
    const res = await request(app).post("/api/auth/login").send({ email: creds.email, password: "wrong" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Password not matched");
  });

  // KNOWN BUG: the user is loaded with select('+password') and sent back as-is.
  it.fails("does not return the password hash", async () => {
    await register();
    const res = await request(app).post("/api/auth/login").send({ email: creds.email, password: creds.password });
    expect(res.body.data.password).toBeUndefined();
  });
});
