import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { Button, ErrorBox } from "../components/Ui.jsx";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  FileDown,
  Plus,
  Trash2,
} from "lucide-react";

const subjects = [
  "Accounting",
  "Afrikaans First Additional Language",
  "Afrikaans Home Language",
  "Agricultural Management Practices",
  "Agricultural Sciences",
  "Agricultural Technology",
  "Business Studies",
  "Civil Technology",
  "Computer Applications Technology",
  "Consumer Studies",
  "Dance Studies",
  "Design",
  "Dramatic Arts",
  "Economics",
  "Electrical Technology",
  "Engineering Graphics and Design",
  "English First Additional Language",
  "English Home Language",
  "Geography",
  "History",
  "Hospitality Studies",
  "Information Technology",
  "isiNdebele First Additional Language",
  "isiNdebele Home Language",
  "isiXhosa First Additional Language",
  "isiXhosa Home Language",
  "isiZulu First Additional Language",
  "isiZulu Home Language",
  "Life Orientation",
  "Life Sciences",
  "Mathematical Literacy",
  "Mathematics",
  "Mechanical Technology",
  "Music",
  "Physical Sciences",
  "Religion Studies",
  "Sepedi First Additional Language",
  "Sepedi Home Language",
  "Sesotho First Additional Language",
  "Sesotho Home Language",
  "Setswana First Additional Language",
  "Setswana Home Language",
  "siSwati First Additional Language",
  "siSwati Home Language",
  "Technical Mathematics",
  "Technical Sciences",
  "Tourism",
  "Tshivenda First Additional Language",
  "Tshivenda Home Language",
  "Visual Arts",
  "Xitsonga First Additional Language",
  "Xitsonga Home Language",
  "Other",
];

const groupKey = (c) =>
  `${c.canonical_field}|${c.qualification_level}|${c.is_extended}`;

const groupLabel = (g) =>
  `${g.canonical_field} · ${g.qualification_level}${g.is_extended ? " (Extended)" : ""}`;

export default function Check() {
  const [step, setStep] = useState(1);
  const [rows, setRows] = useState(
    Array.from({ length: 7 }, () => ({ name: "", mark: "" })),
  );
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedKey, setSelectedKey] = useState("");
  const [results, setResults] = useState([]);
  const [showNotYet, setShowNotYet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .courses()
      .then(setCourses)
      .catch((e) => setError(e.message));
  }, []);

  const grouped = useMemo(() => {
    const map = {};
    courses.forEach((c) => {
      const key = groupKey(c);
      (map[key] ||= {
        key,
        canonical_field: c.canonical_field,
        qualification_level: c.qualification_level,
        is_extended: c.is_extended,
        list: [],
      }).list.push(c);
    });
    return Object.values(map)
      .map((g) => ({
        ...g,
        minAps: Math.min(...g.list.map((c) => c.min_aps)),
        uniCount: new Set(g.list.map((c) => c.university_id ?? c.university_name)).size,
      }))
      .filter((g) =>
        `${g.canonical_field} ${g.qualification_level} ${g.list
          .map((c) => `${c.name} ${c.university_name}`)
          .join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
      .sort(
        (a, b) =>
          a.canonical_field.localeCompare(b.canonical_field) ||
          a.qualification_level.localeCompare(b.qualification_level) ||
          a.is_extended - b.is_extended,
      );
  }, [courses, search]);

  const selectedGroup = grouped.find((g) => g.key === selectedKey);

  const aps = results[0]?.aps;
  const qualifies = results.filter((r) => r.qualifies);
  const uniOf = (r) => r.course.university_id ?? r.course.university_name;
  const uniTotal = new Set(results.map(uniOf)).size;
  const uniQualifies = new Set(qualifies.map(uniOf)).size;
  const notYet = results.filter((r) => !r.qualifies);

  function update(i, key, val) {
    const clean = key === "mark" ? val.replace(/\D/g, "").slice(0, 3) : val;
    setRows((prev) =>
      prev.map((r, n) => (n === i ? { ...r, [key]: clean } : r)),
    );
    if (error) setError("");
  }

  const chosen = new Set(rows.map((r) => r.name).filter(Boolean));
  const filled = rows.filter((r) => r.name && r.mark !== "");
  const countingFilled = filled.filter((r) => r.name !== "Life Orientation");
  const marksReady = countingFilled.length >= 6;
  function addRow() {
    if (rows.length < 12) setRows((prev) => [...prev, { name: "", mark: "" }]);
  }
  function removeRow(i) {
    if (rows.length > 6) setRows((prev) => prev.filter((_, n) => n !== i));
  }

  function next() {
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.name && !r.mark) continue; // fully empty row = ignore
      if (!r.name && r.mark)
        return setError(`Row ${i + 1}: you entered ${r.mark}% but no subject. Choose a subject or clear the mark.`);
      if (r.name && !r.mark)
        return setError(`Row ${i + 1} (${r.name}): enter a mark, or clear the subject.`);
      if (!/^\d{1,3}$/.test(r.mark) || Number(r.mark) > 100)
        return setError(
          `Row ${i + 1} (${r.name}): enter a whole-number mark from 0 to 100, digits only.`,
        );
    }
    const filledNow = rows.filter((r) => r.name && r.mark !== "");
    const countingNow = filledNow.filter((r) => r.name !== "Life Orientation");
    if (countingNow.length < 6)
      return setError(
        filledNow.length === 0
          ? "Enter your subjects and marks first. Without marks we cannot check if you qualify for anything."
          : `You have entered ${countingNow.length} subject(s) that count towards APS. Enter at least 6 (Life Orientation does not count) before choosing a course.`,
      );
    const names = rows.map((r) => r.name.trim().toLowerCase());
    const dup = names.find((n, i) => names.indexOf(n) !== i);
    if (dup)
      return setError(
        `You entered ${rows[names.indexOf(dup)].name} twice. Each subject can only be entered once.`,
      );
    setError("");
    setStep(2);
  }

  async function submit() {
    if (!selectedGroup) return setError("Choose your dream course first.");
    setLoading(true);
    setError("");
    try {
      const list = selectedGroup.list;
      const subjectsPayload = rows.filter((r) => r.name && r.mark !== '').map((r) => ({
        name: r.name,
        mark: Number(r.mark),
      }));
      const checked = await Promise.all(
        list.map(async (c) => ({
          course: c,
          ...(await api.check({
            subjects: subjectsPayload,
            dreamCourseId: c.id,
          })),
        })),
      );
      setResults(
        checked.sort(
          (a, b) =>
            b.qualifies - a.qualifies || a.required_aps - b.required_aps,
        ),
      );
      setShowNotYet(false);
      setStep(3);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function ResultCard({ r }) {
    const rows = r.breakdown || [];
    const unmet = rows.filter((x) => !x.met);
    const checked = r.course.data_verified_at
      ? new Date(r.course.data_verified_at).toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" })
      : null;
    return (
      <div className="card" style={{ padding: 16, marginBottom: 12, borderLeft: r.qualifies ? "4px solid #16a34a" : "4px solid #dc2626" }}>
        <h3 style={{ margin: "0 0 4px" }}>{r.course.university_name}</h3>
        <p className="muted" style={{ margin: "0 0 8px" }}>{r.course.name}</p>
        <p style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700 }}>
          {r.qualifies ? "✅ You qualify" : "❌ You don't qualify"} · APS {r.aps} / needs {r.required_aps}
        </p>
        <details open={!r.qualifies} style={{ margin: "0 0 12px" }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>
            {r.qualifies ? "Why you qualify" : "Why you don't qualify yet"} ({rows.length + 1} requirements checked)
          </summary>
          <ul style={{ margin: "10px 0 0", paddingLeft: 0, listStyle: "none", display: "grid", gap: 8 }}>
            <li>
              {r.aps >= r.required_aps ? "✅" : "❌"} <b>APS:</b> you have {r.aps}, needs {r.required_aps}
              {r.aps >= r.required_aps
                ? r.aps > r.required_aps ? ` — ${r.aps - r.required_aps} above the minimum` : " — exactly meets the minimum"
                : ` — short by ${r.required_aps - r.aps}`}
            </li>
            {rows.filter((x) => !/aps/i.test(x.requirement || "")).map((x, i) => (
              <li key={i}>
                {x.met ? "✅" : "❌"} <b>{x.requirement}:</b> you have {x.your_result}, needs {x.minimum}
                {x.status ? ` — ${x.status}` : x.met ? " — met" : " — not met"}
              </li>
            ))}
            {!rows.length && (
              <li className="muted">No specific subject requirements listed for this course, APS is the main requirement.</li>
            )}
          </ul>
          {r.qualifies && unmet.length === 0 && (
            <p style={{ margin: "10px 0 0" }}>You meet all minimum requirements. Meeting the minimum does not guarantee a place, selection can be competitive.</p>
          )}
        </details>
        <p className="muted" style={{ margin: "0 0 12px" }}>
          <b>Next step:</b> {r.qualifies ? "Check closing dates in the prospectus, then apply." : "See courses you do qualify for below, or check alternative entry routes."}
        </p>
        {(r.course.data_source_year || checked) && (
          <p className="muted" style={{ margin: "0 0 12px" }}>
            {r.course.data_source_year && `${r.course.data_source_year} intake · `}
            {r.course.prospectus_url ? (<a href={r.course.prospectus_url} target="_blank" rel="noreferrer">Source: {r.course.data_source_year} prospectus</a>) : (r.course.data_source_year && `Source: ${r.course.data_source_year} prospectus`)}
            {checked && ` · checked ${checked}`}
          </p>
        )}
        <div className="result-actions">
          {r.course.application_url && (<a className="btn btn-primary" href={r.course.application_url} target="_blank" rel="noreferrer">Apply now <ExternalLink size={17} /></a>)}
          {r.course.prospectus_url && (<a className="btn btn-light" href={r.course.prospectus_url} target="_blank" rel="noreferrer"><FileDown size={17} /> Prospectus</a>)}
        </div>
      </div>
    );
  }

  return (
    <section className="page container narrow">
      <div className="page-heading">
        <span className="eyebrow">YOUR ELIGIBILITY CHECK</span>
        <h1>Let’s find your next step.</h1>
        <p>
          Use your latest marks. You can check again when your results change.
        </p>
      </div>
      <div className="wizard card">
        <div className="wizard-progress">
          <span className={step >= 1 ? "active" : ""}>
            1 <small>Your marks</small>
          </span>
          <i className={step >= 2 ? "active" : ""} />
          <span className={step >= 2 ? "active" : ""}>
            2 <small>Your course</small>
          </span>
          <i className={step >= 3 ? "active" : ""} />
          <span className={step >= 3 ? "active" : ""}>
            3 <small>Your result</small>
          </span>
        </div>
        {error && <ErrorBox message={error} />}

        {step === 1 && (
          <>
            <h2>What are your subjects?</h2>
            <p className="muted">
              Enter your subjects and marks. Most learners have 7, add more if
              you did extra subjects. Life Orientation is excluded from APS,
              your best 6 count.
            </p>
            <p className="muted">
              Marks must be whole numbers from 0 to 100 (digits only, no % sign
              or letters). Each subject can be chosen only once.
            </p>
            <div className="subject-list">
              {rows.map((r, i) => (
                <div className="subject-row" key={i}>
                  <label>
                    <span>Subject {i + 1}</span>
                    <select
                      value={r.name}
                      onChange={(e) => update(i, "name", e.target.value)}
                    >
                      <option value="">Choose subject</option>
                      {subjects.map((s) => (
                        <option
                          key={s}
                          value={s}
                          disabled={s !== r.name && chosen.has(s)}
                        >
                          {s}
                          {s !== r.name && chosen.has(s) ? " (already chosen)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Mark (%)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      placeholder="e.g. 65"
                      aria-label={`Mark for subject ${i + 1}, 0 to 100`}
                      value={r.mark}
                      onChange={(e) => update(i, "mark", e.target.value)}
                    />
                  </label>
                  {rows.length > 6 && (
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => removeRow(i)}
                      aria-label="Remove subject"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {rows.length < 12 && (
              <button type="button" className="text-button" onClick={addRow} style={{ alignSelf: "flex-start" }}>
                <Plus size={18} /> Add another subject
              </button>
            )}
            <p className="muted" style={{ margin: 0 }}>
              {marksReady
                ? `✅ ${countingFilled.length} subjects entered. You can choose your course.`
                : `${countingFilled.length} of 6 subjects entered (Life Orientation does not count towards APS).`}
            </p>
            <Button onClick={next} className={`full btn-large${marksReady ? "" : " btn-not-ready"}`}>
              Choose my course <ArrowRight size={20} />
            </Button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>What do you want to study?</h2>
            <p className="muted">
              Search by course or university. We’ll check every university
              offering it.
            </p>
            <input
              className="search-input"
              placeholder="Search courses…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="course-select">
              {grouped.map((g) => (
                <button
                  key={g.key}
                  className={
                    selectedKey === g.key
                      ? "course-option selected"
                      : "course-option"
                  }
                  onClick={() => setSelectedKey(g.key)}
                >
                  <span>
                    <b>{g.canonical_field}</b>
                    <small>
                      {g.qualification_level}
                      {g.is_extended ? " (Extended)" : ""} · {g.uniCount}{" "}
                      universit{g.uniCount === 1 ? "y" : "ies"} · APS{" "}
                      {g.minAps}+
                    </small>
                  </span>
                  <span className="radio-dot" />
                </button>
              ))}
              {!grouped.length && (
                <p className="muted">No matching courses found.</p>
              )}
            </div>
            <div className="wizard-actions">
              <Button variant="light" onClick={() => setStep(1)}>
                <ArrowLeft size={18} /> Back
              </Button>
              <Button onClick={submit} disabled={loading}>
                {loading ? "Checking…" : "Check my result"}{" "}
                <ArrowRight size={18} />
              </Button>
            </div>
          </>
        )}

        {step === 3 && results.length > 0 && (
          <div className="result-wrap">
            <div
              className={
                qualifies.length
                  ? "result-banner success"
                  : "result-banner fail"
              }
            >
              {qualifies.length ? (
                <CheckCircle2 size={38} />
              ) : (
                <AlertTriangle size={38} />
              )}
              <h2>
                {qualifies.length ? "You Qualify!" : "You Don't Qualify"}
              </h2>
              <p>
                {qualifies.length
                  ? `You qualify for ${selectedGroup ? groupLabel(selectedGroup) : ""} at ${uniQualifies} of ${uniTotal} universit${uniTotal === 1 ? "y" : "ies"}. Your APS is ${aps}.`
                  : `That’s okay. Your APS is ${aps}. Let’s look at alternatives.`}
              </p>
            </div>
            {qualifies.length > 0 && (
              <>
                <h3>✅ You qualify for</h3>
                {qualifies.map((r) => (
                  <ResultCard key={r.course.id} r={r} />
                ))}
              </>
            )}
            {notYet.length > 0 && (
              <>
                <h3>Other options for {selectedGroup ? groupLabel(selectedGroup) : "this course"}</h3>
                <p className="muted">You don't need to see every university you miss. Start with a lower entry route in the same field, or check the same course at another university.</p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
                  <Button onClick={() => navigate("/recommendations", { state: { subjects: rows.filter(r=>r.name&&r.mark!=='').map(r=>({name:r.name,mark:Number(r.mark)})), aps, dreamCourseName: selectedGroup ? groupLabel(selectedGroup) : "", targetResult: results.find(r=>!r.qualifies) || results[0] || null } })}>See courses I DO qualify for <ArrowRight size={17} /></Button>
                  <Button variant="light" onClick={() => setShowNotYet(v => !v)}>{showNotYet ? "Hide" : "Show"} {notYet.length} universities I don't qualify for yet</Button>
                </div>
                {showNotYet && notYet.map((r) => (<ResultCard key={r.course.id} r={r} />))}
              </>
            )}
            {!qualifies.length && (
              <Button
                onClick={() =>
                  navigate("/recommendations", {
                    state: {
                      subjects: rows.filter(r=>r.name&&r.mark!=='').map((r) => ({
                        name: r.name,
                        mark: Number(r.mark),
                      })),
                      aps,
                      dreamCourseName: selectedGroup ? groupLabel(selectedGroup) : "",
                      targetResult: results.find(r=>!r.qualifies) || results[0] || null,
                    },
                  })
                }
              >
                See courses I qualify for <ArrowRight size={17} />
              </Button>
            )}
            <div className="result-actions">
              <Button
                variant="light"
                onClick={() =>
                  navigate("/feedback", {
                    state: { resultId: results[0]?.resultId ?? null, page: "check" },
                  })
                }
              >
                Was this result helpful? Give feedback
              </Button>
            </div>
            <button
              className="text-button"
              onClick={() => {
                setStep(2);
                setResults([]);
              }}
            >
              Check another course
            </button>
          </div>
        )}
      </div>
    </section>
  );
}