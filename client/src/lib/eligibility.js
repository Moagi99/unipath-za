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
  const name = norm(subject).replace(/^(a|an|any) /, "");
  const exact = subjects.find((s) => norm(s.name) === name);
  if (exact) return exact;
  // Generic language requirement, e.g. "First Additional Language 50%":
  // match any entered subject at that level, whichever language it is.
  const genericLevel = {
    "first additional language": " first additional language",
    "additional language": " additional language",
    "fal": " first additional language",
    "home language": " home language",
    "hl": " home language",
    "second additional language": " second additional language",
  }[name];
  if (genericLevel) {
    return subjects
      .filter((s) => norm(s.name).endsWith(genericLevel))
      .sort((a, b) => Number(b.mark) - Number(a.mark))[0];
  }
  if (LANGUAGES.includes(name)) {
    return subjects
      .filter((s) => norm(s.name).startsWith(name + " "))
      .sort((a, b) => Number(b.mark) - Number(a.mark))[0];
  }
  return undefined;
}

export function validateSubjects(subjects = []) {
  const problems = [];
  subjects.forEach((s, i) => {
    const hasName = Boolean(String(s.name || "").trim());
    const hasMark = s.mark !== "" && s.mark != null && String(s.mark).trim() !== "";
    if (hasMark && !hasName) problems.push(`Row ${i + 1}: you entered ${s.mark}% but no subject. Choose a subject or clear the mark.`);
    if (hasName && !hasMark) problems.push(`Row ${i + 1} (${s.name}): enter a mark, or clear the subject.`);
    if (hasMark && (Number(s.mark) < 0 || Number(s.mark) > 100)) problems.push(`Row ${i + 1}: mark must be 0-100.`);
  });
  return problems;
}

export function calculateAPS(subjects = []) {
  const bestBySubject = new Map();

  for (const s of subjects) {
    if (!s.name || s.mark === '' || s.mark == null) continue;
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


function witsPoints(name, mark) {
  if (mark < 40) return 0;
  const base = mark >= 90 ? 8 : mark >= 80 ? 7 : mark >= 70 ? 6 : mark >= 60 ? 5 : mark >= 50 ? 4 : 3;
  if (name === "life orientation") return mark >= 90 ? 4 : mark >= 80 ? 3 : mark >= 70 ? 2 : mark >= 60 ? 1 : 0;
  const bonus = (name.startsWith("english ") || name === "mathematics") && mark >= 60 ? 2 : 0;
  return base + bonus;
}

function witsAPS(subjects, course) {
  const best = new Map();
  for (const s of subjects) {
    if (!s.name || s.mark === "" || s.mark == null) continue;
    const name = norm(s.name), mark = Number(s.mark);
    if (!Number.isFinite(mark)) continue;
    best.set(name, Math.max(best.get(name) ?? -1, mark));
  }
  const forced = new Set();
  if (best.has("life orientation")) forced.add("life orientation");
  for (const group of course?.subject_requirements || []) {
    let pick = null, pickMark = -1;
    for (const opt of group.any_of || []) {
      const f = findSubject(subjects, opt.subject);
      if (f && Number(f.mark) > pickMark) { pick = norm(f.name); pickMark = Number(f.mark); }
    }
    if (pick) forced.add(pick);
  }
  const entries = [...best.entries()].map(([n, m]) => [n, witsPoints(n, m)]);
  const forcedPts = entries.filter(([n]) => forced.has(n)).map(([, pts]) => pts);
  const restPts = entries.filter(([n]) => !forced.has(n)).map(([, pts]) => pts).sort((a, b) => b - a);
  return forcedPts.concat(restPts).slice(0, 7).reduce((sum, n) => sum + n, 0);
}

function witsMatricAverage(subjects) {
  const english = findSubject(subjects, "english");
  const maths = findSubject(subjects, "mathematics") || findSubject(subjects, "mathematical literacy");
  const science = [findSubject(subjects, "life sciences"), findSubject(subjects, "physical sciences")]
    .filter(Boolean).sort((a, b) => Number(b.mark) - Number(a.mark))[0];
  const used = new Set([english, maths, science].filter(Boolean).map((s) => norm(s.name)));
  const others = subjects
    .filter((s) => s.name && s.mark !== "" && norm(s.name) !== "life orientation" && !used.has(norm(s.name)))
    .sort((a, b) => Number(b.mark) - Number(a.mark)).slice(0, 2);
  const picked = [english, maths, science, ...others].filter(Boolean);
  if (picked.length < 5) return null;
  return Math.round(picked.reduce((sum, s) => sum + Number(s.mark), 0) / 5);
}

function uctScore(subjects, course) {
  const rules = course.aps_rules || {};
  const best = new Map();
  for (const s of subjects) {
    if (!s.name || s.mark === '' || s.mark == null) continue;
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
  const breakdown = [];

  const rules = course.aps_rules || {};
  const isUct = !Array.isArray(rules) && rules.system === "uct_fps";
  let fps = null;
  let band = null;
  let requiredAps = Number(course.min_aps);

  if (isUct) {
    const score = uctScore(subjects, course);
    fps = score.fps;
    if (rules.score_max === 900) {
      const sub = Number(rules.aps_subminimum);
      if (Number.isFinite(sub) && sub > 0) {
        breakdown.push({
          requirement: "UCT APS (out of 600)",
          your_result: String(score.aps600),
          minimum: String(sub),
          met: score.aps600 >= sub,
          status: score.aps600 >= sub ? "Meets minimum" : `${sub - score.aps600} points short`,
        });
        if (score.aps600 < sub) {
          reasons.push(
            `Your UCT APS is ${score.aps600}/600. This course needs at least ${sub}, plus NBT scores.`,
          );
        }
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
      if (threshold != null) {
        breakdown.push({
          requirement: `UCT score (out of ${rules.score_max})`,
          your_result: String(fps),
          minimum: String(threshold),
          met: fps >= threshold,
          status: fps >= threshold ? "Meets minimum" : `${threshold - fps} points short`,
        });
        if (fps < threshold) {
          reasons.push(
            `Your UCT score is ${fps}/${rules.score_max}. Entry bands for this course start at ${threshold}.`,
          );
        }
      }
    }
  } else if (/witwatersrand|\bwits\b/i.test(course.university_name || course.university || "")) {
    if (requiredAps > 0) {
      const score = witsAPS(subjects, course);
      breakdown.push({
        requirement: "Wits APS (out of 56)",
        your_result: String(score),
        minimum: String(requiredAps),
        met: score >= requiredAps,
        status: score >= requiredAps ? "Meets minimum" : `${requiredAps - score} point${requiredAps - score === 1 ? "" : "s"} short`,
      });
      if (score < requiredAps) reasons.push(`Your Wits APS is ${score}/56. This course needs at least ${requiredAps}.`);
    } else {
      const avg = witsMatricAverage(subjects);
      band = "NBT required";
      breakdown.push({
        requirement: "Wits Composite Index (Health Sciences)",
        your_result: avg == null ? "Not enough subjects entered" : `${avg}% matric average (5 subjects)`,
        minimum: "No published APS minimum",
        met: avg != null,
        status: "Selection by Composite Index: 60% matric average + 40% NBT. NBT required",
      });
      if (avg == null) reasons.push("Wits Health Sciences selects on a Composite Index (matric average + NBT), not APS. Enter English, Mathematics, Life/Physical Sciences and two other subjects.");
    }
  } else {
    if (Array.isArray(rules) && rules.length) {
      const matched = rules.find(
        (r) => r.when_subject && findSubject(subjects, r.when_subject),
      );
      const fallback = rules.find((r) => !r.when_subject);
      requiredAps = Number((matched || fallback || rules[0]).min_aps);
    }
    breakdown.push({
      requirement: "Admission Point Score (APS)",
      your_result: String(aps),
      minimum: String(requiredAps),
      met: aps >= requiredAps,
      status:
        aps >= requiredAps
          ? "Meets minimum"
          : `${requiredAps - aps} point${requiredAps - aps === 1 ? "" : "s"} short`,
    });
    if (aps < requiredAps) {
      reasons.push(
        `Your APS is ${aps}. This course needs at least ${requiredAps}.`,
      );
    }
  }

  const minOf = (opt) =>
    opt.min_mark != null
      ? Number(opt.min_mark)
      : minMarkForLevel(Number(opt.min_level) || 0);

  const groups = Array.isArray(course.subject_requirements)
    ? course.subject_requirements
    : [];

  if (groups.length > 0) {
    for (const group of groups) {
      const options = Array.isArray(group.any_of) ? group.any_of : [];
      const evaluated = options.map((opt) => {
        const found = findSubject(subjects, opt.subject);
        return {
          opt,
          min: minOf(opt),
          mark: found ? Number(found.mark) : null,
        };
      });
      const passed = evaluated.find((e) => e.mark != null && e.mark >= e.min);
      const entered = evaluated.filter((e) => e.mark != null);
      const label = options
        .map((o) => `${o.subject} ${minOf(o)}%+`)
        .join(" or ");

      if (passed) {
        breakdown.push({
          requirement: passed.opt.subject,
          your_result: `${passed.mark}%`,
          minimum: `${passed.min}%`,
          met: true,
          status: "Meets minimum",
        });
      } else if (entered.length) {
        const closest = entered.sort(
          (a, b) => a.min - a.mark - (b.min - b.mark),
        )[0];
        breakdown.push({
          requirement: options.map((o) => o.subject).join(" or "),
          your_result: `${closest.mark}% (${closest.opt.subject})`,
          minimum: `${closest.min}%`,
          met: false,
          status: `${closest.min - closest.mark} percentage points short`,
        });
        reasons.push(`You need ${label}.`);
        missing_subjects.push(options.map((o) => o.subject).join(" / "));
      } else {
        breakdown.push({
          requirement: options.map((o) => o.subject).join(" or "),
          your_result: "Not entered",
          minimum: options.map((o) => `${minOf(o)}%`).join(" or "),
          met: false,
          status: "Subject not entered",
        });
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

      if (
        name === "mathematics" &&
        !found &&
        findSubject(subjects, "mathematical literacy")
      ) {
        breakdown.push({
          requirement: "Mathematics",
          your_result: "Maths Literacy entered",
          minimum: `${min}%`,
          met: false,
          status: "Maths Literacy not accepted",
        });
        reasons.push(
          `Maths Literacy does not replace Mathematics for this course. You need ${min}% in Mathematics.`,
        );
        missing_subjects.push("Mathematics");
        continue;
      }

      const mark = found ? Number(found.mark) : null;
      breakdown.push({
        requirement: req.subject,
        your_result: mark == null ? "Not entered" : `${mark}%`,
        minimum: `${min}%`,
        met: mark != null && mark >= min,
        status:
          mark == null
            ? "Subject not entered"
            : mark >= min
              ? "Meets minimum"
              : `${min - mark} percentage points short`,
      });

      if (mark == null || mark < min) {
        reasons.push(
          found
            ? `You need ${min}% in ${req.subject}; you have ${mark}%.`
            : `You need ${min}% in ${req.subject}, but it was not entered.`,
        );
        missing_subjects.push(req.subject);
      }
    }

    if (
      course.maths_type === "Mathematics" &&
      !reqs.some((r) => norm(r.subject) === "mathematics")
    ) {
      const math = findSubject(subjects, "mathematics");
      if (!math) {
        breakdown.push({
          requirement: "Mathematics",
          your_result: "Not entered",
          minimum: "Required",
          met: false,
          status: "Maths Literacy not accepted",
        });
        reasons.push(
          "This course requires Mathematics. Maths Literacy is not accepted.",
        );
      } else if (Number(math.mark) < 30) {
        breakdown.push({
          requirement: "Mathematics",
          your_result: `${math.mark}%`,
          minimum: "30%",
          met: false,
          status: `${30 - Number(math.mark)} percentage points short`,
        });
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
    required_aps: requiredAps,
    breakdown,
    reasons,
    missing_subjects: [...new Set(missing_subjects)],
  };
}