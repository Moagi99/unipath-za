import { Router } from "express";
import { query } from "../db.js";
const router = Router();
const fields = `c.*,u.name AS university_name,u.website_url,u.prospectus_url,u.application_url`;
router.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim();
    const { rows } = await query(
      `SELECT ${fields} FROM courses c JOIN universities u ON u.id=c.university_id WHERE ($1='' OR c.name ILIKE $2 OR u.name ILIKE $2 OR c.faculty ILIKE $2) ORDER BY c.min_aps,c.name`,
      [search, `%${search}%`],
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
router.get("/:id", async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT ${fields} FROM courses c JOIN universities u ON u.id=c.university_id WHERE c.id=$1`,
      [req.params.id],
    );
    if (!rows.length)
      return res.status(404).json({ error: "Course not found" });
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
});
export default router;
