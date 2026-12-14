import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("app", () => {
  it("GET / answers the welcome text", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.text).toContain("Welcome to the Portfolio");
  });

  it("unknown routes are a JSON 404", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, message: "Route not found" });
  });

  it.each([
    "http://localhost:5173",
    "http://localhost:3000",
    "https://portfolio-project-dashboard.vercel.app",
    "https://admirable-douhua-9246c6.netlify.app",
  ])("CORS allows %s", async (origin) => {
    const res = await request(app).get("/").set("Origin", origin);
    expect(res.headers["access-control-allow-origin"]).toBe(origin);
  });

  it("CORS does not allow other origins", async () => {
    const res = await request(app).get("/").set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
