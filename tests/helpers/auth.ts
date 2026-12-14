import jwt from "jsonwebtoken";
import { User } from "../../src/app/modules/auth/auth.model";

export const OWNER = { name: "Owner", email: "owner@example.com", phone: "0999", role: "user" };

/** Seeds the owner account (collections are wiped after each test) and returns an Authorization header value. */
export const seedOwner = async () => {
  await User.create({ ...OWNER, password: "hash" });
  return `Bearer ${jwt.sign({ email: OWNER.email, role: OWNER.role }, "test-secret")}`;
};
