import test from "node:test";
import assert from "node:assert/strict";
import { calculateAPS, checkCourse } from "../eligibility.js";
test("APS excludes LO and adds best six only", () => {
  assert.equal(
    calculateAPS([
      { name: "English", mark: 80 },
      { name: "Maths", mark: 70 },
      { name: "Life Orientation", mark: 100 },
      { name: "Science", mark: 60 },
      { name: "Bio", mark: 50 },
      { name: "Geo", mark: 40 },
      { name: "History", mark: 30 },
      { name: "Art", mark: 20 },
    ]),
    7 + 6 + 5 + 4 + 3 + 2,
  );
});
test("APS bands include boundaries", () => {
  assert.equal(
    calculateAPS([
      { name: "A", mark: 100 },
      { name: "B", mark: 80 },
      { name: "C", mark: 79 },
      { name: "D", mark: 70 },
      { name: "E", mark: 69 },
      { name: "F", mark: 60 },
    ]),
    7 + 7 + 6 + 6 + 5 + 5,
  );
});
test("required subject mark is checked and Mathematics cannot be replaced by Maths Literacy", () => {
  const c = {
    min_aps: 20,
    maths_type: "Mathematics",
    required_subjects: [{ subject: "Mathematics", min_mark: 60 }],
  };
  const r = checkCourse(
    [
      { name: "Mathematical Literacy", mark: 90 },
      { name: "English", mark: 80 },
    ],
    c,
  );
  assert.equal(r.qualifies, false);
  assert.ok(
    r.reasons.some((x) =>
      x.includes("Maths Literacy does not replace Mathematics"),
    ),
  );
});
test("qualifies when APS and required marks meet course rules", () => {
  const c = {
    min_aps: 10,
    maths_type: "Mathematics",
    required_subjects: [{ subject: "Mathematics", min_mark: 60 }],
  };
  const r = checkCourse(
    [
      { name: "Mathematics", mark: 70 },
      { name: "English", mark: 70 },
      { name: "Life Orientation", mark: 100 },
    ],
    c,
  );
  assert.equal(r.qualifies, true);
  assert.equal(r.aps, 12);
});

test("duplicate subject names do not inflate APS", () => {
  assert.equal(
    calculateAPS([
      { name: "English", mark: 90 },
      { name: "English", mark: 80 },
    ]),
    7,
  );
});

test("TUT APS excludes Level 1 subjects", () => {
  const subjects = [
    { name: "English", mark: 60 },
    { name: "Mathematics", mark: 60 },
    { name: "Physical Sciences", mark: 50 },
    { name: "Life Sciences", mark: 50 },
    { name: "Geography", mark: 40 },
    { name: "History", mark: 25 },
    { name: "Life Orientation", mark: 90 },
  ];
  assert.equal(calculateAPS(subjects), 5 + 5 + 4 + 4 + 3 + 1);
  assert.equal(calculateAPS(subjects, { excludeLevelOne: true }), 5 + 5 + 4 + 4 + 3);
});

test("TUT Dip IT accepts Maths Lit route at higher APS", () => {
  const course = {
    min_aps: 26,
    qualification_type: "Diploma",
    is_verified: true,
    aps_excludes_level_one: true,
    aps_rules: [
      { when_subject: "Mathematics", min_aps: 26 },
      { when_subject: "Mathematical Literacy", min_aps: 28 },
    ],
    subject_requirements: [
      { any_of: [{ subject: "English", min_level: 4 }] },
      { any_of: [
        { subject: "Mathematics", min_level: 5 },
        { subject: "Mathematical Literacy", min_level: 7 },
      ]},
      { any_of: [
        { subject: "Physical Sciences", min_level: 3 },
        { subject: "Technical Sciences", min_level: 3 },
      ]},
    ],
  };
  const r = checkCourse([
    { name: "English Home Language", mark: 70 },
    { name: "Mathematical Literacy", mark: 85 },
    { name: "Technical Science", mark: 55 },
    { name: "Life Sciences", mark: 60 },
    { name: "Geography", mark: 60 },
    { name: "History", mark: 50 },
    { name: "Life Orientation", mark: 80 },
  ], course);
  assert.equal(r.required_aps, 28);
  assert.equal(r.qualifies, true);
  assert.ok(r.warnings.length > 0);
});

test("BNursing rejects Maths Literacy and enforces bachelor subject count", () => {
  const course = {
    min_aps: 27,
    qualification_type: "Bachelor",
    aps_excludes_level_one: true,
    aps_rules: [{ when_subject: null, min_aps: 27 }],
    subject_requirements: [
      { any_of: [{ subject: "English", min_level: 4 }] },
      { any_of: [{ subject: "Mathematics", min_level: 4 }] },
      { any_of: [{ subject: "Life Sciences", min_level: 4 }] },
    ],
  };
  const r = checkCourse([
    { name: "English", mark: 80 },
    { name: "Mathematical Literacy", mark: 90 },
    { name: "Life Sciences", mark: 80 },
    { name: "Geography", mark: 45 },
    { name: "History", mark: 45 },
    { name: "Tourism", mark: 45 },
  ], course);
  assert.equal(r.qualifies, false);
  assert.ok(r.reasons.some((x) => x.includes("Mathematics level 4")));
});
