import { Router } from "express";
import { query } from "../db.js";
const router = Router();
router.get("/", async (req, res, next) => {
  try {
    const open = String(req.query.open || "").toLowerCase() === "true";
    const { rows } = await query(
      `SELECT * FROM bursaries WHERE ($1=false OR is_open=true) ORDER BY is_open DESC,closing_date NULLS LAST,name`,
      [open],
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    if (!process.env.ADMIN_API_KEY)
      return res
        .status(503)
        .json({ error: "Admin API key is not configured." });
    if (req.get("x-admin-key") !== process.env.ADMIN_API_KEY)
      return res.status(401).json({ error: "Admin access required." });
    const {
      name,
      provider,
      amount,
      closing_date,
      link,
      eligibility_notes,
      is_open,
    } = req.body || {};
    if (!name || !provider)
      return res.status(400).json({ error: "name and provider are required." });
    const { rows } = await query(
      "INSERT INTO bursaries(name,provider,amount,closing_date,link,eligibility_notes,is_open) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [
        name,
        provider,
        amount || null,
        closing_date || null,
        link || null,
        eligibility_notes || null,
        is_open ?? true,
      ],
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    next(e);
  }
});
export default router;
