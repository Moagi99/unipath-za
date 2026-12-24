import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import { checkCourse } from "../lib/eligibility.js";
export function Button({ to, children, variant = "primary", ...props }) {
  const cls = `btn btn-${variant} ${props.className || ""}`.trim();
  return to ? (
    <Link className={cls} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button {...props} className={cls}>
      {children}
    </button>
  );
}
export function CourseCard({ course, userAps = null, userSubjects = [] }) {
  const reqs = course.subject_requirements || course.subjectRequirements || {};
  // Normalize requirements: can be object, array, or nested {any_of:[{subject,min}]}
  const fmtOne = (v) => {
    if (v == null) return "";
    if (typeof v === "number" || typeof v === "string") return String(v);
    if (typeof v === "object") {
      if (Array.isArray(v.any_of)) return `one of ${v.any_of.map(fmtOne).join(" / ")}`;
      if (v.any_of != null) return `one of ${fmtOne(v.any_of)}`;
      // Nested shape: { "English": 50 } or { "English": {min: 50} }
      const keys = Object.keys(v).filter(k => !["subject","name","code","label"].includes(k));
      if (!v.subject && !v.name && !v.code && keys.length === 1 && (typeof v[keys[0]] === "number" || typeof v[keys[0]] === "object")) {
        return `${keys[0]} ${fmtOne(v[keys[0]])}`.replace(/%$/, "") + (String(fmtOne(v[keys[0]])).includes("%") ? "" : "%");
      }
      const subj = v.subject || v.name || v.code || v.subject_name || "";
      const min = v.min ?? v.minimum ?? v.required ?? v.level ?? v.value ?? v.mark ?? v.percentage ?? v.score ?? v.grade ?? v.threshold ?? v.cutoff ?? "";
      if (subj && min !== "") return `${subj} ${min}%`;
      if (subj) return subj;
      if (min !== "") return `${min}%`;
      return JSON.stringify(v);
    }
    return String(v);
  };
  const numOf = (v) => {
    if (typeof v === "number") return v;
    if (typeof v === "string" && !isNaN(Number(v))) return Number(v);
    if (v && typeof v === "object") {
      if (Array.isArray(v.any_of)) { const n = v.any_of.map(numOf).filter(x => x != null); return n.length ? Math.min(...n) : null; }
      const m = v.min ?? v.minimum ?? v.required ?? v.level ?? v.value;
      return m != null && !isNaN(Number(m)) ? Number(m) : null;
    }
    return null;
  };
  let rawReqs = course.subject_requirements || course.subjectRequirements || {};
  try { if (typeof rawReqs === "string") rawReqs = JSON.parse(rawReqs); } catch { rawReqs = {}; }
  let reqList = [];
  if (Array.isArray(rawReqs)) {
    rawReqs.forEach((item) => {
      if (!item || typeof item !== "object") return;
      if (item.subject || item.name || item.code) {
        reqList.push([item.subject || item.name || item.code, item]);
      } else if (Array.isArray(item.any_of)) {
        if (item.any_of.length === 1) {
          const one = item.any_of[0];
          reqList.push([one.subject || one.name || one.code || item.label || "Requirement", one]);
        } else {
          reqList.push([item.label || "One of these", { any_of: item.any_of }]);
        }
      } else if (item.all_of) {
        Object.entries(item.all_of).forEach(([k, v]) => reqList.push([k, v]));
      } else {
        Object.entries(item).forEach(([k, v]) => { if (k !== "any_of") reqList.push([k, v]); });
      }
    });
  } else if (rawReqs && typeof rawReqs === "object") {
    reqList = Object.entries(rawReqs).filter(([, v]) => v != null && v !== "");
  }
  const fmtNeed = (v) => {
    if (v && typeof v === "object" && Array.isArray(v.any_of)) return `${v.any_of.map(fmtOne).join(" OR ")}`;
    if (v && typeof v === "object" && (v.min != null || v.minimum != null || v.required != null)) return `${v.min ?? v.minimum ?? v.required}%`;
    return fmtOne(v);
  };
  const needNum = (v) => numOf(v);

  const subjMap = {};
  userSubjects.forEach(s => { subjMap[String(s.name||"").toLowerCase()] = Number(s.mark); });
  const findMark = (reqName) => {
    const k = String(reqName).toLowerCase();
    if (subjMap[k] != null) return subjMap[k];
    // English / Maths aliases
    for (const [name, mark] of Object.entries(subjMap)) {
      if (k.includes("english") && name.includes("english")) return mark;
      if ((k.includes("math") ) && (name === "mathematics" || name === "mathematical literacy" || name === "technical mathematics")) return mark;
    }
    return null;
  };
  const hasSubjects = userSubjects.length > 0;
  const result = hasSubjects ? checkCourse(userSubjects, course) : null;

  return (
    <article className="card course-card">
      <div className="course-top">
        <span className="pill">{course.faculty || "Course"}</span>
        <span className="aps-pill">{(course.university_name || "").toLowerCase().includes("witwatersrand") ? (Number(course.min_aps) > 0 ? `Wits APS ${course.min_aps}/56` : "Composite Index + NBT") : course.aps_rules?.system === "uct_fps" ? "UCT FPS + NBT" : `APS ${course.min_aps}+`}</span>
      </div>
      <h3>{course.name}</h3>
      <p className="muted">{course.university_name}</p>
      {userAps != null && userAps !== "" && !(course.university_name || "").toLowerCase().includes("witwatersrand") && !(course.aps_rules?.system === "uct_fps") && (
        <p style={{ margin: "6px 0", fontWeight: 700, fontSize: 14 }}>
          Your APS {userAps} / needs {course.min_aps ?? "?"} {Number(userAps) >= Number(course.min_aps ?? 99) ? "✅ APS met" : "❌ APS below"}
        </p>
      )}
            {result && (
        <details style={{ margin: "8px 0" }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>
            {result.qualifies ? "Tap to see why you qualify" : "Tap to see why you don't qualify yet"} ({result.breakdown.length} requirements checked)
          </summary>
          <ul className="req-list">
            {result.breakdown.map((x, i) => (
              <li key={i} className={x.met ? "req-row met" : "req-row unmet"}>
                {x.met ? "✅" : "❌"} <b>{x.requirement}:</b> you have {x.your_result}, needs {x.minimum}
                {x.status ? ` — ${x.status}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
      {!hasSubjects && <p className="muted" style={{ fontSize: 13 }}>{(() => {
  const levelToPct = (lvl) => { const n = Number(lvl); return isNaN(n) ? null : Math.min(80, (n + 1) * 10); };
  const fmtReq = (r) => {
    if (!r) return "";
    if (typeof r === "string") return r;
    const subj = r.subject || r.name || r.code || "";
    const pct = r.min_mark ?? r.min ?? r.minimum ?? (r.min_level != null ? levelToPct(r.min_level) : null);
    return subj && pct != null ? `${subj} ${pct}%` : subj || "";
  };
  let reqs = course.subject_requirements || course.required_subjects || [];
  try { if (typeof reqs === "string") reqs = JSON.parse(reqs); } catch { reqs = []; }
  let lines = [];
  if (Array.isArray(reqs)) {
    reqs.forEach((item) => {
      if (!item) return;
      if (Array.isArray(item.any_of)) {
        const parts = item.any_of.map(fmtReq).filter(Boolean);
        if (parts.length === 1) lines.push(parts[0]);
        else if (parts.length > 1) lines.push(parts.join(" OR "));
      } else if (item.subject || item.name) lines.push(fmtReq(item));
    });
  }
  // APS: base min_aps + aps_rules variations
  let apsText = (course.university_name || "").toLowerCase().includes("witwatersrand") ? (Number(course.min_aps) > 0 ? `Wits APS ${course.min_aps}/56` : "Wits Composite Index + NBT") : course.aps_rules?.system === "uct_fps" ? "UCT FPS + NBT" : course.min_aps != null ? `APS ${course.min_aps}+` : "";
  let rules = course.aps_rules || [];
  try { if (typeof rules === "string") rules = JSON.parse(rules); } catch { rules = []; }
  if (Array.isArray(rules) && rules.length > 1) {
    const extra = rules.filter(r => r.when_subject).map(r => `${r.min_aps} with ${r.when_subject}`).join(", ");
    if (extra) apsText += ` (${extra})`;
  }
  const yours = userSubjects || {};
  const findMark = (subj) => {
    if (!subj) return null;
    const key = Object.keys(yours).find(k => k.toLowerCase() === subj.toLowerCase());
    return key ? Number(yours[key]) : null;
  };
  return (<>
    {apsText ? <p style={{fontWeight: 700, margin: "4px 0"}}>{apsText}</p> : null}
    {lines.length ? (
      <ul style={{margin: "4px 0", paddingLeft: 18}}>
        {lines.map((line, i) => {
          // For OR lines, check if user meets ANY option
          const opts = line.split(" OR ");
          let status = "";
          if (Object.keys(yours).length) {
            const met = opts.some(o => {
              const m = o.match(/^(.+?)\s(\d+)%$/);
              if (!m) return false;
              const have = findMark(m[1]);
              return have != null && have >= Number(m[2]);
            });
            status = met ? " ✅" : " ❌";
          }
          return <li key={i}>{line}{status}</li>;
        })}
      </ul>
    ) : null}
  </>);
})()}
      Verify subject requirements in the prospectus — APS alone does not guarantee admission.</p>}
      <p className="course-desc">
        {course.description ||
          "Explore this qualification and check the official admission requirements."}
      </p>
      {(course.data_source_year || course.data_verified_at) && (
        <p className="muted source-line">
          Source: {course.data_source_year ? `${course.data_source_year} prospectus` : "official prospectus"}
          {course.data_verified_at &&
            ` · checked ${new Date(course.data_verified_at).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })}`}
        </p>
      )}
      <div className="card-actions">
        {course.application_url && (!result || result.qualifies) && (
          <a
            className="btn btn-primary btn-small"
            href={course.application_url}
            target="_blank"
            rel="noreferrer"
          >
            Apply <ExternalLink size={15} />
          </a>
        )}
        {course.prospectus_url && (
          <a
            className="btn btn-light btn-small"
            href={course.prospectus_url}
            target="_blank"
            rel="noreferrer"
          >
            <FileText size={15} /> Prospectus
          </a>
        )}
      </div>
    </article>
  );
}
export function Loading() {
  return <div className="loading">Loading your options…</div>;
}
export function ErrorBox({ message }) {
  return (
    <div className="error-box">
      {message || "Could not load data. Check your connection and try again."}
    </div>
  );
}
export function Empty({
  title = "Nothing to show yet",
  text = "Please check back soon.",
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{text}</p>
      <ArrowRight size={20} />
    </div>
  );
}
