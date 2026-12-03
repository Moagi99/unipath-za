import { Router } from "express";
import { query } from "../db.js";
import { checkCourse, calculateAPS } from "../eligibility.js";
const router = Router();
router.get("/", handle);
router.post("/", handle);
async function handle(req, res, next) {
  try {
    const body = req.method === "POST" ? req.body || {} : req.query;
    let subjects = body.subjects || [];
    if (typeof subjects === "string") {
      try {
        subjects = JSON.parse(subjects);
      } catch {
        return res.status(400).json({ error: "subjects must be valid JSON." });
      }
    }
    if (!Array.isArray(subjects))
      return res.status(400).json({ error: "subjects must be an array." });
    const aps = Number(body.aps) || calculateAPS(subjects);
    const { rows } = await query(
      `SELECT c.*,u.name AS university_name,u.website_url,u.prospectus_url,u.application_url,u.aps_excludes_level_one,u.aps_excludes_life_orientation,u.data_source_year,u.data_verified_at FROM courses c JOIN universities u ON u.id=c.university_id WHERE c.min_aps<=$1 ORDER BY c.min_aps DESC,c.name`,
      [aps],
    );
    const matched = rows
      .filter(
        (c) => subjects.length === 0 || checkCourse(subjects, c).qualifies,
      )
      .sort((a, b) => b.min_aps - a.min_aps);
    res.json(matched);
  } catch (e) {
    next(e);
  }
}
export default router;
