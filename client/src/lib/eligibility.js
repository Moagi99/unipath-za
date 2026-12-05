const ALIASES = new Map([
  ["maths", "mathematics"],
  ["math", "mathematics"],
  ["maths literacy", "mathematical literacy"],
  ["math literacy", "mathematical literacy"],
  ["english fal", "english first additional language"],
  ["english hl", "english home language"],
  ["physical science", "physical sciences"],
  ["technical science", "technical sciences"],
  ["life science", "life sciences"],
]);

const LANGUAGES = [
  "afrikaans",
  "english",
  "isindebele",
  "isixhosa",
  "isizulu",
  "sepedi",
  "sesotho",
  "setswana",
  "siswati",
  "tshivenda",
  "xitsonga",
];

const norm = (s) => {
  const n = String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  return ALIASES.get(n) || n;
};

const levelFor = (mark) =>
  mark >= 80
    ? 7
    : mark >= 70
      ? 6
      : mark >= 60
        ? 5
        : mark >= 50
          ? 4
          : mark >= 40
            ? 3
            : mark >= 30
              ? 2
              : 1;

const minMarkForLevel = (level) =>
  ({ 7: 80, 6: 70, 5: 60, 4: 50, 3: 40, 2: 30, 1: 0 })[level] ?? 0;

function findSubject(subjects, subject) {
  const name = norm(subject);
  const exact = subjects.find((s) => norm(s.name) === name);
  if (exact) return exact;
  if (LANGUAGES.includes(name)) {
    return subjects
      .filter((s) => norm(s.name).startsWith(name + " "))
      .sort((a, b) => Number(b.mark) - Number(a.mark))[0];
  }
  return undefined;
}

export function calculateAPS(subjects = []) {
  const bestBySubject = new Map();

  for (const s of subjects) {
    const name = norm(s.name);
    const mark = Number(s.mark);

    if (
      !name ||
      name === "life orientation" ||
      !Number.isFinite(mark) ||
      mark < 0 ||
      mark > 100
    ) {
      continue;
    }

    bestBySubject.set(name, Math.max(bestBySubject.get(name) ?? -1, mark));
  }

  const points = [...bestBySubject.values()]
    .map((mark) => levelFor(mark))
    .sort((a, b) => b - a);

  return points.slice(0, 6).reduce((sum, n) => sum + n, 0);
}


function uctScore(subjects, course) {
  const rules = course.aps_rules || {};
  const best = new Map();
  for (const s of subjects) {
    const name = norm(s.name);
    const mark = Number(s.mark);
    if (!name || name === "life orientation" || name === "advanced programme mathematics" || !Number.isFinite(mark)) continue;
    best.set(name, Math.max(best.get(name) ?? -1, mark));
  }
  const val = (m) => (m == null ? 0 : m < 40 ? 0 : m);
  const forced = new Set();
  const english = [...best.keys()].find((n) => n.startsWith("english "));
  if (english) forced.add(english);
  for (const group of course.subject_requirements || []) {
    let pick = null, pickMark = -1;
    for (const opt of group.any_of || []) {
      const f = findSubject(subjects, opt.subject);
      if (f && Number(f.mark) > pickMark) { pick = norm(f.name); pickMark = Number(f.mark); }
    }
    if (pick) forced.add(pick);
  }
  const rest = [...best.entries()]
    .filter(([n]) => !forced.has(n))
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(0, 6 - forced.size));
  const counted = [...forced].map((n) => [n, best.get(n)]).concat(rest);
  const aps600 = counted.reduce((sum, [, m]) => sum + val(m), 0);
  let fps = aps600;
  if (rules.score_max === 800) {
    fps = aps600 + val(best.get("mathematics")) + val(best.get("physical sciences"));
  }
  return { aps600, fps };
}

function uctThreshold(rules) {
  const cands = [];
  if (rules.band_a != null) cands.push(rules.band_a);
  if (rules.band_b_wps != null) {
    const uplift = rules.score_max === 900 ? 1.2 : 1.1;
    cands.push(Math.ceil(rules.band_b_wps / uplift));
  }
  const c = rules.band_c;
  if (typeof c === "number") cands.push(c);
  else if (c && !c.destination) {
    const vals = Object.values(c).filter((v) => typeof v === "number");
    if (vals.length) cands.push(Math.min(...vals));
  }
  return cands.length ? Math.min(...cands) : null;
}

export function checkCourse(subjects, course) {
  const aps = calculateAPS(subjects);
  const reasons = [];
  const missing_subjects = [];

  const rules = course.aps_rules || {};
  const isUct = rules.system === "uct_fps";
  let fps = null;
  let band = null;

  if (isUct) {
    const score = uctScore(subjects, course);
    fps = score.fps;
    if (rules.score_max === 900) {
      const sub = Number(rules.aps_subminimum);
      if (Number.isFinite(sub) && sub > 0 && score.aps600 < sub) {
        reasons.push(
          `Your UCT APS is ${score.aps600}/600. This course needs at least ${sub}, plus NBT scores.`,
        );
      }
      band = "NBT required";
    } else {
      const threshold = uctThreshold(rules);
      band =
        rules.band_a != null && fps >= rules.band_a
          ? "A"
          : threshold != null && fps >= threshold
            ? "B/C possible"
            : "Below bands";
      if (threshold != null && fps < threshold) {
        reasons.push(
          `Your UCT score is ${fps}/${rules.score_max}. Entry bands for this course start at ${threshold}.`,
        );
      }
    }
  } else if (aps < Number(course.min_aps)) {
    reasons.push(
      `Your APS is ${aps}. This course needs at least ${course.min_aps}.`,
    );
  }

  const groups = Array.isArray(course.subject_requirements)
    ? course.subject_requirements
    : [];

  if (groups.length > 0) {
    for (const group of groups) {
      const options = Array.isArray(group.any_of) ? group.any_of : [];

      const passed = options.some((opt) => {
        const found = findSubject(subjects, opt.subject);
        if (!found) return false;
        const min =
          opt.min_mark != null
            ? Number(opt.min_mark)
            : minMarkForLevel(Number(opt.min_level) || 0);
        return Number(found.mark) >= min;
      });

      if (!passed) {
        const label = options
          .map((o) => {
            const min =
              o.min_mark != null
                ? Number(o.min_mark)
                : minMarkForLevel(Number(o.min_level) || 0);
            return `${o.subject} ${min}%+`;
          })
          .join(" or ");
        reasons.push(`You need ${label}.`);
        missing_subjects.push(options.map((o) => o.subject).join(" / "));
      }
    }
  } else {
    const reqs = Array.isArray(course.required_subjects)
      ? course.required_subjects
      : [];

    for (const req of reqs) {
      const name = norm(req.subject);
      const min = Number(req.min_mark) || 0;

      const found = findSubject(subjects, req.subject);

      if (name === "mathematics" && !found) {
        const ml = findSubject(subjects, "mathematical literacy");

        if (ml) {
          reasons.push(
            `Maths Literacy does not replace Mathematics for this course. You need ${min}% in Mathematics.`,
          );
          missing_subjects.push("Mathematics");
          continue;
        }
      }

      if (!found || Number(found.mark) < min) {
        const actual = found ? Number(found.mark) : null;

        const message = found
          ? `You need ${min}% in ${req.subject}; you have ${actual}%.`
          : `You need ${min}% in ${req.subject}, but it was not entered.`;

        reasons.push(message);
        missing_subjects.push(req.subject);
      }
    }

    if (
      course.maths_type === "Mathematics" &&
      !reqs.some((r) => norm(r.subject) === "mathematics")
    ) {
      const math = findSubject(subjects, "mathematics");

      if (!math) {
        reasons.push(
          "This course requires Mathematics. Maths Literacy is not accepted.",
        );
      } else if (Number(math.mark) < 30) {
        reasons.push(
          `This course requires Mathematics; your mark is ${math.mark}%.`,
        );
      }
    }
  }

  return {
    qualifies: reasons.length === 0,
    aps,
    fps,
    band,
    required_aps: Number(course.min_aps),
    reasons,
    missing_subjects: [...new Set(missing_subjects)],
  };
}
