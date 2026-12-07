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
export function CourseCard({ course }) {
  return (
    <article className="card course-card">
      <div className="course-top">
        <span className="pill">{course.faculty || "Course"}</span>
        <span className="aps-pill">APS {course.min_aps}+</span>
      </div>
      <h3>{course.name}</h3>
      <p className="muted">{course.university_name}</p>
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
