const ALIASES = new Map([
  ["maths", "mathematics"],
  ["math", "mathematics"],
  ["maths literacy", "mathematical literacy"],
  ["math literacy", "mathematical literacy"],
  ["english", "english"],
  ["english home language", "english"],
  ["english first additional language", "english"],
  ["english fal", "english"],
  ["english hl", "english"],
  ["physical science", "physical sciences"],
  ["technical science", "technical sciences"],
  ["life science", "life sciences"],
]);

const norm = (s) => {
  const n = String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  return ALIASES.get(n) || n;
};

const levelFor = (mark) =>
  mark >= 80 ? 7 : mark >= 70 ? 6 : mark >= 60 ? 5 : mark >= 50 ? 4 : mark >= 40 ? 3 : mark >= 30 ? 2 : 1;

const minMarkForLevel = (level) => ({ 7: 80, 6: 70, 5: 60, 4: 50, 3: 40, 2: 30, 1: 0 })[level] ?? 0;

function bestSubjects(subjects = []) {
  const best = new Map();
  for (const s of subjects) {
    const name = norm(s.name);
    const mark = Number(s.mark);
    if (!name || !Number.isFinite(mark) || mark < 0 || mark > 100) continue;
    if (!best.has(name) || mark > best.get(name).mark) {
      best.set(name, { name: s.name, canonical: name, mark });
    }
  }
  return best;
}

export function calculateAPS(subjects = [], options = {}) {
  const excludeLO = options.excludeLifeOrientation !== false;
  const excludeLevelOne = options.excludeLevelOne === true;
  const points = [...bestSubjects(subjects).values()]
    .filter((s) => !(excludeLO && s.canonical === "life orientation"))
    .map((s) => levelFor(s.mark))
    .filter((p) => !(excludeLevelOne && p === 1))
    .sort((a, b) => b - a);
  return points.slice(0, 6).reduce((sum, n) => sum + n, 0);
}

export function checkCourse(subjects, course) {
  const best = bestSubjects(subjects);
  const aps = calculateAPS(subjects, {
    excludeLifeOrientation: course.aps_excludes_life_orientation !== false,
    excludeLevelOne: course.aps_excludes_level_one === true,
  });
  const reasons = [];
  const warnings = [];
  const missing_subjects = [];

  const groups = Array.isArray(course.subject_requirements) ? course.subject_requirements : [];
  const useNew = groups.length > 0;

  if (useNew) {
    for (const group of groups) {
      const options = Array.isArray(group.any_of) ? group.any_of : [];
      const passed = options.some((opt) => {
        const found = best.get(norm(opt.subject));
        return found && found.mark >= minMarkForLevel(Number(opt.min_level) || 0);
      });
      if (!passed) {
        const label = options
          .map((o) => `${o.subject} level ${o.min_level} (${minMarkForLevel(Number(o.min_level))}%+)`)
          .join(" or ");
        reasons.push(`You need ${label}.`);
        missing_subjects.push(options.map((o) => o.subject).join(" / "));
      }
    }
  } else {
    const reqs = Array.isArray(course.required_subjects) ? course.required_subjects : [];
    for (const req of reqs) {
      const name = norm(req.subject);
      const min = Number(req.min_mark) || 0;
      const found = best.get(name);
      if (name === "mathematics" && !found && best.has("mathematical literacy")) {
        reasons.push(`Maths Literacy does not replace Mathematics for this course. You need ${min}% in Mathematics.`);
        missing_subjects.push("Mathematics");
        continue;
      }
      if (!found || found.mark < min) {
        reasons.push(found ? `You need ${min}% in ${req.subject}; you have ${found.mark}%.` : `You need ${min}% in ${req.subject}, but it was not entered.`);
        missing_subjects.push(req.subject);
      }
    }
    if (course.maths_type === "Mathematics" && !reqs.some((r) => norm(r.subject) === "mathematics")) {
      const math = best.get("mathematics");
      if (!math) reasons.push("This course requires Mathematics. Maths Literacy is not accepted.");
      else if (math.mark < 30) reasons.push(`This course requires Mathematics; your mark is ${math.mark}%.`);
    }
  }

  let requiredAps = Number(course.min_aps);
  const rules = Array.isArray(course.aps_rules) ? course.aps_rules : [];
  if (rules.length) {
    const matched = rules.find((r) => r.when_subject && best.has(norm(r.when_subject)));
    const fallback = rules.find((r) => !r.when_subject);
    requiredAps = Number((matched || fallback || rules[0]).min_aps);
  }
  if (aps < requiredAps) {
    reasons.unshift(`Your APS is ${aps}. This course needs at least ${requiredAps}.`);
  }

  const type = String(course.qualification_type || "").toLowerCase();
  if (type.includes("bachelor") || type.includes("diploma")) {
    const needLevel = type.includes("bachelor") ? 4 : 3;
    const count = [...best.values()].filter(
      (s) => s.canonical !== "life orientation" && levelFor(s.mark) >= needLevel,
    ).length;
    if (count < 4) {
      reasons.push(`This ${type.includes("bachelor") ? "bachelor's degree" : "diploma"} needs at least four subjects at level ${needLevel} or higher, excluding Life Orientation. You have ${count}.`);
    }
  }

  if (course.additional_requirements) warnings.push(course.additional_requirements);
  if (course.closing_date) {
    const close = new Date(course.closing_date);
    if (!Number.isNaN(close.getTime()) && close < new Date()) {
      warnings.push(`Applications for this intake closed on ${close.toISOString().slice(0, 10)}. Check the university website for the next intake.`);
    }
  }
  if (course.is_verified) {
    warnings.push("Meeting the minimum requirements does not guarantee admission. Selection and space limits may apply.");
  }

  return {
    qualifies: reasons.length === 0,
    aps,
    required_aps: requiredAps,
    reasons,
    warnings,
    missing_subjects: [...new Set(missing_subjects)],
  };
}
