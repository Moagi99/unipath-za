const norm = (s) =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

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
    .map((mark) =>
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
                  : 1,
    )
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

  const reqs = Array.isArray(course.required_subjects)
    ? course.required_subjects
    : [];

  for (const req of reqs) {
    const name = norm(req.subject);
    const min = Number(req.min_mark) || 0;

    let found = subjects.find((s) => norm(s.name) === name);

    if (name === "mathematics" && !found) {
      const ml = subjects.find((s) =>
        ["mathematical literacy", "maths literacy"].includes(norm(s.name)),
      );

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
    const math = subjects.find((s) => norm(s.name) === "mathematics");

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

  return {
    qualifies: reasons.length === 0,
    aps,
    required_aps: Number(course.min_aps),
    reasons,
    missing_subjects: [...new Set(missing_subjects)],
  };
}
