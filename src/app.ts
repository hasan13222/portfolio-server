import express, { Application, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./app/routes";
import { notFoundHandler } from "./app/middleware/notFoundHandler";
import { globalErrorHandler } from "./app/middleware/globalErrorHander";
const app: Application = express();

// Vercel sits one proxy hop in front of the app; trust it so req.ip is the visitor's IP (used by rate limits).
app.set("trust proxy", 1);

// cors middleware
const corsOptions = {
  origin: ["http://localhost:5173", "http://localhost:3000", "https://portfolio-project-dashboard.vercel.app", "https://admirable-douhua-9246c6.netlify.app",],
};
app.use(cors(corsOptions));

app.options("*", cors(corsOptions));
// json parser
app.use(express.json());
// cookie parser
app.use(cookieParser());

// application routes
app.use("/api", router);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello ! Welcome to the Portfolio.");
});

// not found route handler
app.all("*", notFoundHandler);

// global error handler
app.use(globalErrorHandler);

export default app;
