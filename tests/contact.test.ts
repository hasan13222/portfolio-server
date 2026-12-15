import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock("nodemailer", () => ({ default: { createTransport }, createTransport }));

import app from "../src/app";
import config from "../src/app/config";
import { ContactMessage } from "../src/app/modules/contact/contact.model";
import { escapeHtml } from "../src/app/utils/mailer";

const valid = { name: "Ada Client", email: "ada@client.example", message: "I need a <b>website</b>." };

// The rate limit is per IP and lives for the whole file, so each request gets its own IP unless a test pins one.
let ipCounter = 0;
const post = (body: object, ip = `10.0.${Math.floor(++ipCounter / 250)}.${ipCounter % 250}`) =>
  request(app).post("/api/contact").set("X-Forwarded-For", ip).send(body);

const mailTo = (to: string) => sendMail.mock.calls.map(([opts]) => opts).find((opts) => opts.to === to);

beforeEach(() => {
  sendMail.mockReset();
  sendMail.mockResolvedValue({ messageId: "x" });
});

describe("POST /api/contact", () => {
  it("needs no token, saves the message and answers 201 with its id", async () => {
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ success: true, statusCode: 201, message: "Message sent" });

    const saved = await ContactMessage.findById(res.body.data.id).lean();
    expect(saved).toMatchObject({ ...valid, notified: true, autoReplied: true });
    expect(saved?.createdAt).toBeInstanceOf(Date);
  });

  it("stores messages in their own contact_messages collection", () => {
    expect(ContactMessage.collection.collectionName).toBe("contact_messages");
  });

  it("emails the owner with the visitor as reply-to and the message HTML-escaped", async () => {
    await post(valid);
    const mail = mailTo("owner@example.com");
    expect(mail).toMatchObject({
      from: { name: "Portfolio", address: "site@example.com" },
      replyTo: { name: valid.name, address: valid.email },
      subject: "Portfolio contact: Ada Client",
    });
    expect(mail.text).toContain(valid.message);
    expect(mail.html).toContain("I need a &lt;b&gt;website&lt;/b&gt;.");
    expect(mail.html).not.toContain("<b>website</b>");
  });

  it("auto-replies to the visitor with fixed text that carries none of their input", async () => {
    await post(valid);
    const reply = mailTo(valid.email);
    expect(reply).toMatchObject({ from: { name: "Portfolio", address: "site@example.com" }, subject: "Thanks for your message" });
    expect(reply.text).toContain("I've received your message");
    for (const field of [valid.name, "website"]) {
      expect(reply.text).not.toContain(field);
      expect(reply.html).not.toContain(field);
    }
  });

  it("trims the fields before saving and sending", async () => {
    const res = await post({ name: "  Ada  ", email: " ada@client.example ", message: "  Hi  " });
    expect(res.status).toBe(201);
    expect(await ContactMessage.findById(res.body.data.id).lean()).toMatchObject({ name: "Ada", email: "ada@client.example", message: "Hi" });
    expect(mailTo("ada@client.example")).toBeDefined();
  });

  it.each([
    ["name missing", { ...valid, name: "" }, "name"],
    ["name blank", { ...valid, name: "   " }, "name"],
    ["name with a line break", { ...valid, name: "Ada\nBcc: x@y.z" }, "name"],
    ["name too long", { ...valid, name: "a".repeat(101) }, "name"],
    ["email invalid", { ...valid, email: "not-an-email" }, "email"],
    ["email missing", { name: valid.name, message: valid.message }, "email"],
    ["message missing", { ...valid, message: "" }, "message"],
    ["message too long", { ...valid, message: "a".repeat(5001) }, "message"],
  ])("rejects %s with a 400 and sends nothing", async (_label, body, path) => {
    const res = await post(body);
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ success: false, message: "Validation Error" });
    expect(res.body.errorSources.map((e: { path: string }) => e.path)).toContain(path);
    expect(sendMail).not.toHaveBeenCalled();
    expect(await ContactMessage.countDocuments()).toBe(0);
  });

  it("answers a filled honeypot as a success but stores and sends nothing", async () => {
    const res = await post({ ...valid, website: "https://spam.example" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ success: true });
    expect(sendMail).not.toHaveBeenCalled();
    expect(await ContactMessage.countDocuments()).toBe(0);
  });

  it("an empty honeypot is ignored", async () => {
    const res = await post({ ...valid, website: "" });
    expect(res.status).toBe(201);
    expect(await ContactMessage.countDocuments()).toBe(1);
  });

  it("still succeeds and keeps the message when the owner email fails", async () => {
    sendMail.mockImplementation(async (opts) => {
      if (opts.to === "owner@example.com") throw new Error("SMTP down");
      return { messageId: "x" };
    });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(await ContactMessage.findById(res.body.data.id).lean()).toMatchObject({ notified: false, autoReplied: true });
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("records a failed auto-reply without failing the request", async () => {
    sendMail.mockImplementation(async (opts) => {
      if (opts.to === valid.email) throw new Error("mailbox unavailable");
      return { messageId: "x" };
    });
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    const res = await post(valid);
    expect(res.status).toBe(201);
    expect(await ContactMessage.findById(res.body.data.id).lean()).toMatchObject({ notified: true, autoReplied: false });
  });

  it("keeps the message, with both flags false, when SMTP is not configured", async () => {
    const { smtp_pass } = config;
    config.smtp_pass = undefined;
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await post(valid);
      expect(res.status).toBe(201);
      expect(await ContactMessage.findById(res.body.data.id).lean()).toMatchObject({ notified: false, autoReplied: false });
      expect(sendMail).not.toHaveBeenCalled();
    } finally {
      config.smtp_pass = smtp_pass;
      errorSpy.mockRestore();
    }
  });

  it("allows 5 messages per IP per hour, then answers 429", async () => {
    const ip = "203.0.113.7";
    for (let i = 0; i < 5; i++) expect((await post(valid, ip)).status).toBe(201);
    const res = await post(valid, ip);
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ success: false, message: "Too many messages. Please try again later." });
    expect(await ContactMessage.countDocuments()).toBe(5);
    // Another IP is not affected.
    expect((await post(valid, "203.0.113.8")).status).toBe(201);
  });
});

describe("escapeHtml", () => {
  it("escapes the five HTML special characters", () => {
    expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;");
  });
});
