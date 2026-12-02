import { Router } from "express";
import { query } from "../db.js";
const router = Router();
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await query("SELECT * FROM universities ORDER BY name");
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
export default router;
