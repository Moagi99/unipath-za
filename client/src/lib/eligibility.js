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

export function checkCourse(subjects, course) {
  const aps = calculateAPS(subjects);
  const reasons = [];
  const missing_subjects = [];

  if (aps < Number(course.min_aps)) {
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
    required_aps: Number(course.min_aps),
    reasons,
    missing_subjects: [...new Set(missing_subjects)],
  };
}
