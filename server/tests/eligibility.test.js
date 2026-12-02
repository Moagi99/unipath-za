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
