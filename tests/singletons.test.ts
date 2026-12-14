import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";

// /about/personal-details and /dashboard/summary hold one document: POST creates it, later POSTs update it.
const cases = [
  {
    path: "/api/about/personal-details",
    valid: {
      name: "Jamil", picture: "https://img.example/me.png", title: "Developer", description: "Hi",
      birthDate: "1995-01-01T00:00:00.000Z", address: "Dhaka", email: "me@example.com", phone: "0123",
      nationality: "Bangladeshi", study: "CSE", degree: "BSc", interest: "Coding", freelance: "Available",
    },
    field: "title",
  },
  {
    path: "/api/dashboard/summary",
    valid: { title: "Hello", subtitle: "I build things", description: "About me", picture: "https://img.example/s.png" },
    field: "subtitle",
  },
];

describe.each(cases)("$path (single document)", ({ path, valid, field }) => {
  it("GET before anything is saved answers with no data", async () => {
    const res = await request(app).get(path);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ success: true });
    expect(res.body.data).toBeUndefined();
  });

  it("first POST creates, GET returns it", async () => {
    const created = await request(app).post(path).send(valid);
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject(valid);

    const got = await request(app).get(path);
    expect(got.body.data).toMatchObject(valid);
  });

  it("second POST updates the same document instead of adding one", async () => {
    const first = await request(app).post(path).send(valid);
    await request(app).post(path).send({ ...valid, [field]: "changed" });

    const got = await request(app).get(path);
    expect(got.body.data._id).toBe(first.body.data._id);
    expect(got.body.data[field]).toBe("changed");
  });

  it(`first POST without '${field}' is a 400 validation error`, async () => {
    const { [field]: _omit, ...invalid } = valid as Record<string, unknown>;
    const res = await request(app).post(path).send(invalid);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation Error");
  });
});
