import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { env, isProd } from "./config/env";
import { csrfGuard } from "./middleware/csrf";
import { errorHandler, notFound } from "./middleware/error";
import routes from "./routes";
import seoRoutes from "./routes/seo.routes";

const app = express();

app.set("trust proxy", env.TRUST_PROXY);
app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin: env.CLIENT_URL.split(",").map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
if (!isProd) app.use(morgan("dev"));

app.use(seoRoutes); // /sitemap.xml, /rss.xml, /share/*

app.use(
  "/api",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false })
);
app.use("/api", csrfGuard, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
