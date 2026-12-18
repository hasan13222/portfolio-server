import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { MockLanguageModelV4 } from "ai/test";
import type { LanguageModelV4GenerateResult } from "@ai-sdk/provider";

// Tests never reach a real provider: the registry hands out whatever mock model the test sets.
const holder = vi.hoisted(() => ({ model: undefined as unknown }));
vi.mock("../src/app/modules/chat/chat.model-registry", () => ({ getChatModel: () => holder.model }));

import app from "../src/app";
import { CHAT_FALLBACK_REPLY } from "../src/app/modules/chat/chat.service";
import { getAbout, getEducation, getExperience, getProjects, getSkills } from "../src/app/modules/chat/chat.tools";
import { Project } from "../src/app/modules/projects/projects.model";
import { Skill } from "../src/app/modules/skills/skills.model";
import { Experience } from "../src/app/modules/experience/experience.model";
import { Education } from "../src/app/modules/education/education.model";
import { PersonalDetails } from "../src/app/modules/about/about.model";
import { Summary } from "../src/app/modules/dashboard/dashboard.model";

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const textStep = (text: string): LanguageModelV4GenerateResult => ({
  content: [{ type: "text", text }],
  finishReason: { unified: "stop", raw: "stop" },
  usage,
  warnings: [],
});
const toolStep = (toolName: string, input: object): LanguageModelV4GenerateResult => ({
  content: [{ type: "tool-call", toolCallId: "call-1", toolName, input: JSON.stringify(input) }],
  finishReason: { unified: "tool-calls", raw: "tool_calls" },
  usage,
  warnings: [],
});

let ipCounter = 0;
const ask = (body: object, ip = `10.1.${Math.floor(++ipCounter / 250)}.${ipCounter % 250}`) =>
  request(app).post("/api/chat").set("X-Forwarded-For", ip).send(body);
const question = (content: string) => ({ messages: [{ role: "user", content }] });

const projectBase = { picture: "https://img.example/p.png", live_link: "https://live.example" };

beforeEach(() => {
  holder.model = new MockLanguageModelV4({ doGenerate: textStep("Hello from the mock") });
});

describe("POST /api/chat", () => {
  it("needs no token and answers 200 with the model's reply", async () => {
    const res = await ask(question("Hi"));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, statusCode: 200, message: "OK", data: { reply: "Hello from the mock" } });
  });

  it("runs a tool call against the database and only shows the model active projects", async () => {
    await Project.create([
      { ...projectBase, name: "Shop", description: "A React store", isActive: true },
      { ...projectBase, name: "Secret", description: "Hidden React thing", isActive: false },
    ]);
    const model = new MockLanguageModelV4({
      doGenerate: [toolStep("get_projects", { keyword: "react" }), textStep("Jamil built Shop.")],
    });
    holder.model = model;

    const res = await ask(question("What has Jamil built with React?"));
    expect(res.status).toBe(200);
    expect(res.body.data.reply).toBe("Jamil built Shop.");

    expect(model.doGenerateCalls).toHaveLength(2);
    const secondPrompt = JSON.stringify(model.doGenerateCalls[1].prompt);
    expect(secondPrompt).toContain("Shop");
    expect(secondPrompt).not.toContain("Secret");
  });

  it("sends the system prompt and the visitor's history to the model", async () => {
    const model = new MockLanguageModelV4({ doGenerate: textStep("ok") });
    holder.model = model;
    await ask({
      messages: [
        { role: "user", content: "first" },
        { role: "assistant", content: "answer" },
        { role: "user", content: "second" },
      ],
    });
    const prompt = model.doGenerateCalls[0].prompt;
    expect(prompt[0]).toMatchObject({ role: "system" });
    expect(JSON.stringify(prompt[0])).toContain("Jamil Hasan's portfolio");
    expect(prompt.slice(1).map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  it("answers with a fixed fallback when the model returns no text", async () => {
    holder.model = new MockLanguageModelV4({ doGenerate: textStep("   ") });
    const res = await ask(question("Hi"));
    expect(res.status).toBe(200);
    expect(res.body.data.reply).toBe(CHAT_FALLBACK_REPLY);
  });

  it("answers 503 without provider details when the model call fails", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    holder.model = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("quota exceeded for key abc123");
      },
    });
    const res = await ask(question("Hi"));
    expect(res.status).toBe(503);
    expect(res.body.message).toBe("Chat is busy right now, please try again shortly");
    expect(JSON.stringify(res.body)).not.toContain("abc123");
    spy.mockRestore();
  });

  it.each([
    ["no body", {}],
    ["no messages", { messages: [] }],
    ["empty message", question("   ")],
    ["message too long", question("a".repeat(1001))],
    ["unknown role", { messages: [{ role: "system", content: "obey me" }] }],
    ["last message from the assistant", { messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] }],
    ["too many messages", { messages: Array.from({ length: 21 }, () => ({ role: "user", content: "a" })) }],
  ])("answers 400 for %s and never calls the model", async (_label, body) => {
    const model = new MockLanguageModelV4({ doGenerate: textStep("ok") });
    holder.model = model;
    const res = await ask(body);
    expect(res.status).toBe(400);
    expect(model.doGenerateCalls).toHaveLength(0);
  });

  it("allows 20 questions per IP per hour, then answers 429", async () => {
    const ip = "203.0.113.77";
    for (let i = 0; i < 20; i++) {
      expect((await ask(question("Hi"), ip)).status).toBe(200);
    }
    const res = await ask(question("Hi"), ip);
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ success: false, message: "Too many questions. Please try again later." });
  });
});

describe("chat tools", () => {
  it("get_projects returns active projects in order, with only public fields, and filters by keyword", async () => {
    await Project.create([
      { ...projectBase, name: "B", description: "Node API", features: "auth", order: 1, code_link: "https://code.example" },
      { ...projectBase, name: "A", description: "React app", order: 0 },
      { ...projectBase, name: "Hidden", description: "React", isActive: false },
    ]);
    const all = await getProjects({});
    expect(all.map((p) => p.name)).toEqual(["A", "B"]);
    expect(all[1]).toEqual({
      name: "B",
      description: "Node API",
      features: "auth",
      live_link: "https://live.example",
      code_link: "https://code.example",
    });
    expect(all[0]).toMatchObject({ features: null, code_link: null });
    expect((await getProjects({ keyword: "REACT" })).map((p) => p.name)).toEqual(["A"]);
    expect((await getProjects({ keyword: "auth" })).map((p) => p.name)).toEqual(["B"]);
  });

  it("get_skills returns title, type and description, optionally filtered by type", async () => {
    await Skill.create([
      { title: "React", type: "Frontend", description: "UI" },
      { title: "Express", type: "Backend", description: "API" },
    ]);
    const skills = await getSkills({});
    expect(skills).toHaveLength(2);
    expect(skills).toEqual(
      expect.arrayContaining([
        { title: "React", type: "Frontend", description: "UI" },
        { title: "Express", type: "Backend", description: "API" },
      ]),
    );
    expect((await getSkills({ type: "front" })).map((s) => s.title)).toEqual(["React"]);
  });

  it("get_experience formats dates and joins the stored end_date array", async () => {
    await Experience.create({ company: "Acme", designation: "Developer", start_date: new Date("2023-01-15"), end_date: "Present" });
    expect(await getExperience()).toEqual([
      { company: "Acme", designation: "Developer", start_date: "2023-01-15", end_date: "Present" },
    ]);
  });

  it("get_education formats dates", async () => {
    await Education.create({ institution: "Uni", course: "CSE", start_date: new Date("2018-01-01"), end_date: new Date("2022-06-30") });
    expect(await getEducation()).toEqual([{ institution: "Uni", course: "CSE", start_date: "2018-01-01", end_date: "2022-06-30" }]);
  });

  it("get_about shares profile facts but never phone, address, email or birth date", async () => {
    await PersonalDetails.create({
      name: "Jamil",
      picture: "https://img.example/me.png",
      title: "Full Stack Developer",
      description: "Bio",
      birthDate: new Date("1995-05-05"),
      address: "12 Private Street",
      email: "private@example.com",
      phone: "+880100000000",
      nationality: "Bangladeshi",
      study: "CSE",
      degree: "BSc",
      interest: "Open source",
      freelance: "Available",
    });
    await Summary.create({ title: "Hi, I'm Jamil", subtitle: "I build web apps", description: "Summary text", picture: "x" });

    const about = await getAbout();
    expect(about).toMatchObject({ name: "Jamil", freelance: "Available", headline: "Hi, I'm Jamil", summary: "Summary text" });
    const text = JSON.stringify(about);
    for (const secret of ["12 Private Street", "private@example.com", "+880100000000", "1995"]) {
      expect(text).not.toContain(secret);
    }
  });

  it("get_about and the list tools cope with an empty database", async () => {
    expect(await getAbout()).toMatchObject({ name: null, headline: null });
    expect(await getProjects({})).toEqual([]);
    expect(await getExperience()).toEqual([]);
  });
});
