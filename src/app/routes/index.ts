import express from "express";
import { authRoutes } from "../modules/auth/auth.route";
import { dashboardRoutes } from "../modules/dashboard/dashboard.route";
import { personalDetailsRoutes } from "../modules/about/about.route";
import { educationRoutes } from "../modules/education/education.route";
import { experienceRoutes } from "../modules/experience/experience.route";
import { skillRoutes } from "../modules/skills/skills.route";
import { projectRoutes } from "../modules/projects/projects.route";
import { contactRoutes } from "../modules/contact/contact.route";
import { chatRoutes } from "../modules/chat/chat.route";

const router = express.Router();

const moduleRouters = [
  {
    path: "/auth",
    routes: authRoutes,
  },
  {
    path: "/dashboard",
    routes: dashboardRoutes,
  },
  {
    path: "/about",
    routes: personalDetailsRoutes,
  },
  {
    path: "/education",
    routes: educationRoutes,
  },
  {
    path: "/experience",
    routes: experienceRoutes,
  },
  {
    path: "/skills",
    routes: skillRoutes,
  },
  {
    path: "/projects",
    routes: projectRoutes,
  },
  {
    path: "/contact",
    routes: contactRoutes,
  },
  {
    path: "/chat",
    routes: chatRoutes,
  },
];

moduleRouters.forEach((route) => {
  router.use(route.path, route.routes);
});

export default router;
