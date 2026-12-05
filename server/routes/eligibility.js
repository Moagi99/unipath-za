import { Router } from "express";
import { query } from "../db.js";
import { checkCourse } from "../eligibility.js";
const router = Router();
router.post("/", async (req, res, next) => {
  try {
    const { subjects, dreamCourseId } = req.body || {};
    if (!Array.isArray(subjects) || !dreamCourseId)
      return res
        .status(400)
        .json({ error: "Please provide subjects and a dreamCourseId." });
    if (subjects.length < 6 || subjects.length > 12)
      return res
        .status(400)
        .json({ error: "Please enter between 6 and 12 subjects." });
    if (
      subjects.some(
        (s) =>
          typeof s.name !== "string" ||
          !s.name.trim() ||
          s.name.trim().length > 80 ||
          !Number.isInteger(Number(s.mark)) ||
          String(s.mark).trim() === "" ||
          /[^0-9]/.test(String(s.mark).trim()) ||
          Number(s.mark) < 0 ||
          Number(s.mark) > 100,
      )
    )
      return res
        .status(400)
        .json({
          error: "Each subject needs a name and a whole-number mark between 0 and 100.",
        });
    const names = subjects.map((s) => String(s.name).trim().toLowerCase());
    if (new Set(names).size !== names.length)
      return res
        .status(400)
        .json({ error: "Please enter each subject only once." });
    const { rows } = await query(
      "SELECT c.*,u.aps_excludes_level_one,u.aps_excludes_life_orientation FROM courses c JOIN universities u ON u.id=c.university_id WHERE c.id=$1",
      [
      dreamCourseId,
    ]);
    if (!rows.length)
      return res.status(404).json({ error: "Course not found" });
    const course = rows[0],
      result = checkCourse(subjects, course);
    await query(
      "INSERT INTO learner_checks(subjects,aps,dream_course_id,result) VALUES($1,$2,$3,$4)",
      [JSON.stringify(subjects), result.aps, course.id, JSON.stringify(result)],
    );
    const university = await query(
      "SELECT name,website_url,prospectus_url,application_url FROM universities WHERE id=$1",
      [course.university_id],
    );
    res.json({
      ...result,
      course: { id: course.id, name: course.name, ...university.rows[0] },
    });
  } catch (e) {
    next(e);
  }
});
export default router;
