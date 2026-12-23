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
  const reqList = Object.entries(reqs).filter(([, v]) => v != null && v !== "");
  const fmtNeed = (v) => {
    if (typeof v === "number" || typeof v === "string") return `${v}%`;
    if (v && typeof v === "object") {
      if (Array.isArray(v.any_of)) return `one of ${v.any_of.join("% / ")}%`;
      if (v.any_of != null) return `one of ${v.any_of}%`;
      if (v.min != null) return `${v.min}%`;
      if (v.minimum != null) return `${v.minimum}%`;
      if (v.value != null) return `${v.value}%`;
      return JSON.stringify(v);
    }
    return String(v);
  };
  const needNum = (v) => {
    if (typeof v === "number") return v;
    if (typeof v === "string" && !isNaN(Number(v))) return Number(v);
    if (v && typeof v === "object") {
      if (Array.isArray(v.any_of)) return Math.min(...v.any_of.map(Number));
      if (v.min != null) return Number(v.min);
      if (v.minimum != null) return Number(v.minimum);
    }
    return null;
  };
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
      {reqList.length > 0 ? (
        <ul style={{ margin: "6px 0 10px", paddingLeft: 18, fontSize: 14 }}>
          {reqList.map(([name, need]) => {
            const yours = hasSubjects ? findMark(name) : null;
            return <li key={name}>{name}: needs {fmtNeed(need)}{hasSubjects ? (yours == null ? " — you don't have this subject ❌" : (needNum(need) != null && yours >= needNum(need)) ? ` — you have ${yours}% ✅` : ` — you have ${yours}% ❌`) : ""}</li>;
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
