import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import adminRoutes from "./routes/admin.js";

const app = new Hono();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) return allowedOrigins[0];
      if (allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        return origin;
      }
      return allowedOrigins[0];
    },
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.get("/", (c) => {
  return c.json({
    message: "A² API is alive",
  });
});

app.route("/api/admin", adminRoutes);

const port = Number(process.env.PORT || 4000);

serve({
  fetch: app.fetch,
  port,
});

console.log(`API running on http://localhost:${port}`);
