import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import universities from "./routes/universities.js";
import courses from "./routes/courses.js";
import eligibility from "./routes/eligibility.js";
import recommendations from "./routes/recommendations.js";
import bursaries from "./routes/bursaries.js";
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, service: "UniPath ZA API" });
  } catch {
    res.status(503).json({ ok: false, error: "Database unavailable" });
  }
});
app.use("/api/universities", universities);
app.use("/api/courses", courses);
app.use("/api/check-eligibility", eligibility);
app.use("/api/recommendations", recommendations);
app.use("/api/bursaries", bursaries);
app.use((req, res) => res.status(404).json({ error: "API route not found" }));
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(500)
    .json({
      error:
        process.env.NODE_ENV === "production"
          ? "Server error. Please try again later."
          : err.message,
    });
});
const port = process.env.PORT || 4000;
if (process.env.NODE_ENV !== "test" && !process.env.VERCEL)
  app.listen(port, () => console.log(`UniPath ZA API listening on ${port}`));
export default app;
