import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
export function Button({ to, children, variant = "primary", ...props }) {
  const cls = `btn btn-${variant}`;
  return to ? (
    <Link className={cls} to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className={cls} {...props}>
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

  return (
    <article className="card course-card">
      <div className="course-top">
        <span className="pill">{course.faculty || "Course"}</span>
        <span className="aps-pill">APS {course.min_aps}+</span>
      </div>
      <h3>{course.name}</h3>
      <p className="muted">{course.university_name}</p>
      {userAps != null && userAps !== "" && (
        <p style={{ margin: "6px 0", fontWeight: 700, fontSize: 14 }}>
          Your APS {userAps} / needs {course.min_aps ?? "?"} {Number(userAps) >= Number(course.min_aps ?? 99) ? "✅ APS met" : "❌ APS below"}
        </p>
      )}
      {false && reqList.length > 0 ? (
        <ul style={{ margin: "6px 0 10px", paddingLeft: 18, fontSize: 14 }}>
          {reqList.map(([name, need]) => {
            const yours = hasSubjects ? findMark(name) : null;
            return <li key={name}>{name === 'One of these' ? `One of these: ${fmtNeed(need)}` : `${name}: ${fmtNeed(need)}`}{hasSubjects ? (yours == null ? " — you don't have this subject ❌" : (needNum(need) != null && yours >= needNum(need)) ? ` — you have ${yours}% ✅` : ` — you have ${yours}% ❌`) : ""}</li>;
          })}
        </ul>
      ) : (
        <p className="muted" style={{ fontSize: 13 }}>⚠️ Subject requirements not listed here — verify in the official prospectus before applying.</p>
      )}
      {!hasSubjects && <p className="muted" style={{ fontSize: 13 }}>Verify subject requirements in the prospectus — APS alone does not guarantee admission.</p>}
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
        {course.application_url && (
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
