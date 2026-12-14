import { describe, expect, it, vi } from "vitest";
import express, { Request, Response } from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { z } from "zod";
import { verifyCookieToken, verifyToken } from "../src/app/middleware/auth";
import { validateRequest } from "../src/app/middleware/validateRequest";
import { globalErrorHandler } from "../src/app/middleware/globalErrorHander";
import { User } from "../src/app/modules/auth/auth.model";

// These middlewares are not mounted on any route yet; test them on a throwaway app.
const makeApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  const ok = (req: Request, res: Response) => res.json({ user: req.user });
  app.get("/bearer", verifyToken(), ok);
  app.get("/admin", verifyToken("admin"), ok);
  app.get("/cookie", verifyCookieToken(), ok);
  app.post("/validate", validateRequest(z.object({ body: z.object({ name: z.string() }) })), (_req, res) => res.json({ ok: true }));
  app.use(globalErrorHandler);
  return app;
};

const sign = (payload: object) => jwt.sign(payload, "test-secret");
const seedUser = () => User.create({ name: "U", email: "u@example.com", password: "hash", phone: "1", role: "user" });

describe("verifyToken", () => {
  it("401s without a token", async () => {
    const res = await request(makeApp()).get("/bearer");
    expect(res.status).toBe(401);
  });

  it("401s for a token signed with another secret", async () => {
    const bad = jwt.sign({ email: "u@example.com", role: "user" }, "other");
    const res = await request(makeApp()).get("/bearer").set("Authorization", `Bearer ${bad}`);
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, message: "You are not authorized" });
  });

  it("401s for an expired token", async () => {
    await seedUser();
    const expired = jwt.sign({ email: "u@example.com", role: "user" }, "test-secret", { expiresIn: -10 });
    const res = await request(makeApp()).get("/bearer").set("Authorization", `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it("404s when the user in the token no longer exists", async () => {
    const res = await request(makeApp()).get("/bearer").set("Authorization", `Bearer ${sign({ email: "gone@example.com", role: "user" })}`);
    expect(res.status).toBe(404);
  });

  it("passes a valid token through and sets req.user", async () => {
    await seedUser();
    const res = await request(makeApp()).get("/bearer").set("Authorization", `Bearer ${sign({ email: "u@example.com", role: "user" })}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: "u@example.com", role: "user" });
  });

  it("401s when the role is not allowed", async () => {
    await seedUser();
    const res = await request(makeApp()).get("/admin").set("Authorization", `Bearer ${sign({ email: "u@example.com", role: "user" })}`);
    expect(res.status).toBe(401);
  });
});

describe("verifyCookieToken", () => {
  it("401s without a cookie", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await request(makeApp()).get("/cookie");
    expect(res.status).toBe(401);
  });

  it("adds the token and user name to req.user", async () => {
    await seedUser();
    const token = sign({ email: "u@example.com", role: "user" });
    const res = await request(makeApp()).get("/cookie").set("Cookie", `token=${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: "u@example.com", token, name: "U" });
  });
});

describe("validateRequest", () => {
  it("400s with zod issues for a bad body", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await request(makeApp()).post("/validate").send({ name: 1 });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, message: "Validation Error" });
    expect(res.body.errorSources[0].path).toBe("name");
  });

  it("calls next for a good body", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const res = await request(makeApp()).post("/validate").send({ name: "ok" });
    expect(res.body).toEqual({ ok: true });
  });
});
