import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";
import { Project } from "../src/app/modules/projects/projects.model";
import { seedOwner } from "./helpers/auth";

const base = "/api/projects";
const project = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  picture: "https://img.example/p.png",
  description: `${name} description`,
  live_link: "https://example.com",
  ...extra,
});

describe("projects: visibility and order", () => {
  let auth: string;
  beforeEach(async () => {
    auth = await seedOwner();
  });

  const create = async (name: string, extra: Record<string, unknown> = {}) => {
    const res = await request(app).post(base).set("Authorization", auth).send(project(name, extra));
    expect(res.status).toBe(201);
    return res.body.data as { _id: string; order: number; isActive: boolean };
  };
  const names = (res: request.Response) => res.body.data.map((p: { name: string }) => p.name);

  it("a new project is active and goes to the end of the list", async () => {
    const a = await create("A");
    const b = await create("B");
    expect(a).toMatchObject({ isActive: true, order: 0 });
    expect(b).toMatchObject({ isActive: true, order: 1 });
  });

  it("the public GET hides inactive projects; /all still lists them", async () => {
    await create("A");
    const b = await create("B");
    await request(app).patch(`${base}/${b._id}`).set("Authorization", auth).send({ isActive: false });

    const pub = await request(app).get(base);
    expect(names(pub)).toEqual(["A"]);

    const all = await request(app).get(`${base}/all`).set("Authorization", auth);
    expect(all.status).toBe(201);
    expect(names(all)).toEqual(["A", "B"]);
    expect(all.body.data[1].isActive).toBe(false);
  });

  it("a project saved before isActive existed still shows publicly", async () => {
    // Bypass mongoose defaults to mimic a legacy document.
    await Project.collection.insertOne(project("Legacy"));
    const pub = await request(app).get(base);
    expect(names(pub)).toEqual(["Legacy"]);
  });

  it("both lists are sorted by order, ties by creation", async () => {
    await create("A", { order: 5 });
    await create("B", { order: 1 });
    await create("C", { order: 1 });
    expect(names(await request(app).get(base))).toEqual(["B", "C", "A"]);
    expect(names(await request(app).get(`${base}/all`).set("Authorization", auth))).toEqual(["B", "C", "A"]);
  });

  it("PATCH /reorder stores the new order and returns the full sorted list", async () => {
    const a = await create("A");
    const b = await create("B");
    const c = await create("C", { isActive: false });

    const res = await request(app)
      .patch(`${base}/reorder`)
      .set("Authorization", auth)
      .send({ ids: [c._id, a._id, b._id] });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Projects reordered successfully");
    expect(names(res)).toEqual(["C", "A", "B"]);

    expect(names(await request(app).get(base))).toEqual(["A", "B"]);
  });

  it("PATCH /reorder rejects a list that misses, repeats or invents a project", async () => {
    const a = await create("A");
    const b = await create("B");
    const bodies = [
      { ids: [a._id] }, // missing B
      { ids: [a._id, a._id] }, // repeat
      { ids: [a._id, b._id, "64b000000000000000000000"] }, // unknown
      { ids: [a._id, "not-an-id"] }, // malformed
      { ids: [] },
      {},
    ];
    for (const body of bodies) {
      const res = await request(app).patch(`${base}/reorder`).set("Authorization", auth).send(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.body.success).toBe(false);
    }
    expect(names(await request(app).get(`${base}/all`).set("Authorization", auth))).toEqual(["A", "B"]);
  });

  it("GET /all and PATCH /reorder without a token are 401", async () => {
    const a = await create("A");
    const responses = await Promise.all([
      request(app).get(`${base}/all`),
      request(app).patch(`${base}/reorder`).send({ ids: [a._id] }),
    ]);
    for (const res of responses) {
      expect(res.status).toBe(401);
      expect(res.body).toMatchObject({ success: false, message: "You are not authorized" });
    }
  });
});
