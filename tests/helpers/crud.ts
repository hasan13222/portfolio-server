import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../../src/app";
import { seedOwner } from "./auth";

const MISSING_ID = "64b000000000000000000000";

/**
 * Shared contract for the list-style modules (education, experience, skills, projects).
 * The dashboard and the portfolio both depend on this response shape.
 */
export const describeCrudModule = (
  base: string,
  valid: Record<string, unknown>,
  update: Record<string, unknown>,
  requiredField: string,
  /** What the API echoes back for `valid`, when it differs (e.g. type coercion). */
  expected: Record<string, unknown> = valid,
) => {
  describe(`${base} CRUD`, () => {
    let auth: string;
    beforeEach(async () => {
      auth = await seedOwner();
    });
    const post = (body: object) => request(app).post(base).set("Authorization", auth).send(body);

    it("GET returns an empty list with a 'Data not Found' message", async () => {
      const res = await request(app).get(base);
      // NOTE: list endpoints answer 201, not 200. Clients ignore the code, so this is pinned as-is.
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ success: true, statusCode: 201, message: "Data not Found", data: [] });
    });

    it("POST creates an item and GET lists it", async () => {
      const created = await post(valid);
      expect(created.status).toBe(201);
      expect(created.body.success).toBe(true);
      expect(created.body.data).toMatchObject(stringifyDates(expected));
      expect(created.body.data._id).toBeTypeOf("string");

      const list = await request(app).get(base);
      expect(list.body.data).toHaveLength(1);
      expect(list.body.data[0]._id).toBe(created.body.data._id);
    });

    it(`POST without required '${requiredField}' is a 400 validation error`, async () => {
      const { [requiredField]: _omit, ...invalid } = valid;
      const res = await post(invalid);
      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({ success: false, message: "Validation Error" });
      expect(res.body.errorSources).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: requiredField })]),
      );
    });

    it("PATCH updates the stored item", async () => {
      const created = await post(valid);
      const id = created.body.data._id;

      const res = await request(app).patch(`${base}/${id}`).set("Authorization", auth).send(update);
      expect(res.status).toBe(200);
      // NOTE: findByIdAndUpdate runs without { new: true }, so the response holds the OLD document.
      expect(res.body.data._id).toBe(id);

      const list = await request(app).get(base);
      expect(list.body.data[0]).toMatchObject(stringifyDates(update));
    });

    it("DELETE removes the item", async () => {
      const created = await post(valid);
      const id = created.body.data._id;

      const res = await request(app).delete(`${base}/${id}`).set("Authorization", auth);
      expect(res.status).toBe(200);
      expect(res.body.data._id).toBe(id);

      const list = await request(app).get(base);
      expect(list.body.data).toEqual([]);
    });

    it("DELETE of an unknown id answers 200 with data null", async () => {
      const res = await request(app).delete(`${base}/${MISSING_ID}`).set("Authorization", auth);
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ message: "Data not Found", data: null });
    });

    it("a malformed id is a 400 'Invalid Id'", async () => {
      const res = await request(app).patch(`${base}/not-an-id`).set("Authorization", auth).send(update);
      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({ success: false, message: "Invalid Id" });
    });

    it("POST, PATCH and DELETE without a token are 401 and change nothing", async () => {
      const created = await post(valid);
      const id = created.body.data._id;

      const responses = await Promise.all([
        request(app).post(base).send(valid),
        request(app).patch(`${base}/${id}`).send(update),
        request(app).delete(`${base}/${id}`),
      ]);
      for (const res of responses) {
        expect(res.status).toBe(401);
        expect(res.body).toMatchObject({ success: false, message: "You are not authorized" });
      }

      const list = await request(app).get(base);
      expect(list.body.data).toHaveLength(1);
      expect(list.body.data[0]).toMatchObject(stringifyDates(expected));
    });

    it("a forged token is 401", async () => {
      const res = await request(app).post(base).set("Authorization", "Bearer not.a.jwt").send(valid);
      expect(res.status).toBe(401);
    });
  });
};

/** Dates come back as ISO strings over JSON. */
const stringifyDates = (obj: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v]),
  );
