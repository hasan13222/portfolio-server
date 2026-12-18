import type { ToolSet } from "ai" with { "resolution-mode": "import" };
import { tool } from "ai";
import { z } from "zod";
import { personalDetailsServies } from "../about/about.service";
import { dashboardServies } from "../dashboard/dashboard.service";
import { educationServices } from "../education/education.service";
import { experienceServices } from "../experience/experience.service";
import { projectServices } from "../projects/projects.service";
import { skillServices } from "../skills/skills.service";

/*
 * Read-only tools the chat model may call. Each one reuses the public service, so the model
 * sees what the site shows, and returns only an allow-list of fields. There is no write tool
 * and no free-form query, so a visitor can't reach users, contact messages or hidden projects.
 */

/*
 * Size caps on what goes back to the model. Tool results are resent on every later step,
 * so a very long description or a big list would grow every request as the database grows.
 */
export const MAX_TOOL_ITEMS = 30;
export const MAX_TEXT_CHARS = 500;

/** Shortens text over MAX_TEXT_CHARS, ending it with an ellipsis. Anything else passes through. */
export const clip = <T>(value: T): T | string =>
  typeof value === "string" && value.length > MAX_TEXT_CHARS ? `${value.slice(0, MAX_TEXT_CHARS - 1)}…` : value;

const capList = <T>(items: T[]) => items.slice(0, MAX_TOOL_ITEMS);

const includes = (value: unknown, needle: string) =>
  typeof value === "string" && value.toLowerCase().includes(needle.toLowerCase());

const day = (value: unknown) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  return value ?? null;
};

export const getProjects = async ({ keyword }: { keyword?: string }) => {
  const projects = (await projectServices.getProjectFromDb()).map((p) => ({
    name: p.name ?? null,
    description: p.description,
    features: p.features ?? null,
    live_link: p.live_link,
    code_link: p.code_link ?? null,
  }));
  // Filter on the full text, then cap and clip what the model sees.
  const matches = keyword
    ? projects.filter((p) => includes(p.name, keyword) || includes(p.description, keyword) || includes(p.features, keyword))
    : projects;
  return capList(matches).map((p) => ({ ...p, description: clip(p.description), features: clip(p.features) }));
};

export const getSkills = async ({ type }: { type?: string }) => {
  const skills = (await skillServices.getSkillFromDb()).map((s) => ({
    title: s.title,
    type: s.type,
    description: s.description,
  }));
  const matches = type ? skills.filter((s) => includes(s.type, type)) : skills;
  return capList(matches).map((s) => ({ ...s, description: clip(s.description) }));
};

export const getExperience = async () =>
  capList(await experienceServices.getExperienceFromDb()).map((e) => ({
    company: e.company,
    designation: e.designation,
    start_date: day(e.start_date),
    // Stored as an array of strings (see CLAUDE.md), e.g. ["Present"].
    end_date: Array.isArray(e.end_date) ? e.end_date.map(day).join(", ") : day(e.end_date),
  }));

export const getEducation = async () =>
  capList(await educationServices.getEducationFromDb()).map((e) => ({
    institution: e.institution,
    course: e.course,
    start_date: day(e.start_date),
    end_date: day(e.end_date),
  }));

/** Profile facts safe to share. Phone, address, email and birth date are left out on purpose. */
export const getAbout = async () => {
  const [details, summary] = await Promise.all([
    personalDetailsServies.getPersonalDetailsFromDb(),
    dashboardServies.getSummaryFromDb(),
  ]);
  return {
    name: details?.name ?? null,
    title: details?.title ?? null,
    description: clip(details?.description ?? null),
    nationality: details?.nationality ?? null,
    study: details?.study ?? null,
    degree: details?.degree ?? null,
    interest: details?.interest ?? null,
    freelance: details?.freelance ?? null,
    headline: summary?.title ?? null,
    subtitle: summary?.subtitle ?? null,
    summary: clip(summary?.description ?? null),
  };
};

// Plain tool objects (what the SDK's tool() helper returns), so this file needs no runtime import
// of the ES-module-only `ai` package (see chat.model-registry.ts).
export const chatTools = {
  get_projects: {
    description:
      "List the projects shown on the portfolio: name, description, features, live link and code link. Optionally filter by a keyword such as a technology or topic.",
    inputSchema: z.object({
      keyword: z.string().max(100).optional().describe("Optional word to filter by, e.g. 'React' or 'e-commerce'"),
    }),
    execute: getProjects,
  },
  get_skills: {
    description: "List skills and technologies with their type (e.g. frontend, backend, tools) and a short description.",
    inputSchema: z.object({
      type: z.string().max(50).optional().describe("Optional skill type to filter by"),
    }),
    execute: getSkills,
  },
  get_experience: {
    description: "List work experience: company, designation, start date and end date ('Present' if current).",
    inputSchema: z.object({}),
    execute: getExperience,
  },
  get_education: {
    description: "List education: institution, course, start date and end date.",
    inputSchema: z.object({}),
    execute: getEducation,
  },
  get_about: {
    description:
      "Profile summary: name, title, bio, nationality, study, degree, interests, freelance availability and the site headline.",
    inputSchema: z.object({}),
    execute: getAbout,
  },
} satisfies ToolSet;
