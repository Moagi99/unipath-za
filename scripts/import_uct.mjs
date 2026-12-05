import fs from "fs";
import pg from "pg";

const data = JSON.parse(fs.readFileSync("data/uct/uct-2027.json", "utf8"));

const FACULTY = {
  commerce: "Commerce",
  ebe: "Engineering & Built Environment",
  law: "Law",
  science: "Science",
  health: "Health Sciences",
  humanities: "Humanities",
};

const strict = (v) => (typeof v === "object" && v !== null ? v.a : v);

function subjectGroups(s) {
  const groups = [];
  if (s.mathematics != null)
    groups.push({ any_of: [{ subject: "Mathematics", min_mark: strict(s.mathematics) }] });
  if (s.physical_sciences != null)
    groups.push({ any_of: [{ subject: "Physical Sciences", min_mark: strict(s.physical_sciences) }] });
  if (s.physical_or_life_sciences != null)
    groups.push({ any_of: [
      { subject: "Physical Sciences", min_mark: s.physical_or_life_sciences },
      { subject: "Life Sciences", min_mark: s.physical_or_life_sciences },
    ]});
  if (s.english_hl != null || s.english_fal != null)
    groups.push({ any_of: [
      { subject: "English Home Language", min_mark: s.english_hl },
      { subject: "English First Additional Language", min_mark: s.english_fal },
    ].filter(o => o.min_mark != null) });
  if (s.english != null)
    groups.push({ any_of: [
      { subject: "English Home Language", min_mark: s.english },
      { subject: "English First Additional Language", min_mark: s.english },
    ]});
  if (s.nsc_music != null)
    groups.push({ any_of: [{ subject: "Music", min_mark: s.nsc_music }] });
  return groups;
}

function lowestThreshold(p) {
  const c = p.band_c;
  if (typeof c === "number") return c;
  if (c && typeof c === "object") {
    if (c.min != null) return c.min;
    const vals = Object.values(c).filter(v => typeof v === "number");
    if (vals.length) return Math.min(...vals);
  }
  return p.band_a ?? p.band_b_wps;
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const client = await pool.connect();
try {
  await client.query("BEGIN");
  const uni = await client.query(
    "SELECT id, name FROM universities WHERE name ILIKE '%cape town%' OR name ILIKE '%uct%'"
  );
  if (uni.rowCount !== 1) throw new Error(`Expected 1 UCT row, got ${uni.rowCount}: ${JSON.stringify(uni.rows)}`);
  const uid = uni.rows[0].id;
  console.log("University:", uni.rows[0].name, uid);

  const del = await client.query("DELETE FROM courses WHERE university_id=$1", [uid]);
  console.log("Deleted placeholder rows:", del.rowCount);

  for (const p of data.programmes) {
    const threshold = lowestThreshold(p);
    const minAps = Math.max(0, Math.min(42, Math.floor((threshold / p.score_max) * 42) - 3));
    const apsRules = {
      system: "uct_fps",
      score_max: p.score_max,
      band_a: p.band_a ?? null,
      band_b_wps: p.band_b_wps ?? null,
      band_c: p.band_c ?? null,
      aps_subminimum: p.aps_subminimum ?? null,
      wps_max: p.wps_max ?? null,
      international_fps: p.international_fps ?? null,
      nbt: p.nbt,
      next_three_best_each: p.subjects.next_three_best_each ?? null,
      scoring: data.scoring,
      source_page: p.source_page,
    };
    const extra = [
      p.additional,
      p.subjects.next_three_best_each
        ? `Next three best subjects each ${p.subjects.next_three_best_each}%+.` : null,
      `UCT FPS bands (max ${p.score_max}): A ${p.band_a ?? "n/a"}, B (WPS) ${p.band_b_wps ?? "n/a"}, C ${JSON.stringify(p.band_c)}.`,
    ].filter(Boolean).join(" ");

    await client.query(
      `INSERT INTO courses (university_id, name, faculty, min_aps, maths_type,
         subject_requirements, aps_rules, additional_requirements, source_year, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)`,
      [
        uid, p.name, FACULTY[p.faculty] ?? p.faculty, minAps,
        p.subjects.mathematics != null ? "Mathematics" : "Maths Lit Accepted",
        JSON.stringify(subjectGroups(p.subjects)),
        JSON.stringify(apsRules), extra, data.prospectus_year,
      ]
    );
  }
  await client.query("COMMIT");
  console.log(`Imported ${data.programmes.length} UCT programmes.`);
} catch (e) {
  await client.query("ROLLBACK");
  console.error("Rolled back:", e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
