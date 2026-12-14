import { describeCrudModule } from "./helpers/crud";

describeCrudModule(
  "/api/education",
  { institution: "Dhaka University", course: "BSc CSE", start_date: new Date("2015-01-01"), end_date: new Date("2019-01-01") },
  { course: "MSc CSE" },
  "institution",
);

describeCrudModule(
  "/api/experience",
  { company: "Acme", designation: "Engineer", start_date: new Date("2020-01-01"), end_date: "Present" },
  { designation: "Senior Engineer" },
  "company",
  // NOTE: the schema declares end_date as `[String, Date]`, which mongoose reads as an array of strings.
  { company: "Acme", designation: "Engineer", start_date: new Date("2020-01-01"), end_date: ["Present"] },
);

describeCrudModule(
  "/api/skills",
  { title: "React", description: "Frontend library", type: "frontend" },
  { description: "UI library" },
  "title",
);

describeCrudModule(
  "/api/projects",
  { name: "Portfolio", picture: "https://img.example/p.png", description: "My site", live_link: "https://example.com", code_link: "https://github.com/x/y", features: "SSR" },
  { name: "Portfolio v2" },
  "live_link",
);
