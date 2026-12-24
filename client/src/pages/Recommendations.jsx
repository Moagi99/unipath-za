import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../api.js";
import { CourseCard, Loading, ErrorBox, Empty, Button } from "../components/Ui.jsx";

const PAGE = 12;

export default function Recommendations() {
  const loc = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [aps, setAps] = useState(loc.state?.aps ?? "");
  const [subjects] = useState(loc.state?.subjects ?? []);
  const [dreamCourseName] = useState(loc.state?.dreamCourseName ?? "");
  const [targetResult] = useState(loc.state?.targetResult ?? null);
  const [query, setQuery] = useState("");
  const [uni, setUni] = useState("All");
  const [faculty, setFaculty] = useState("All");
  const [open, setOpen] = useState({});
  const [visible, setVisible] = useState({});

  async function load() {
    setLoading(true); setError("");
    try {
      setItems(await api.recommendations({ aps: Number(aps) || 0, subjects }));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (loc.state?.aps) load();
    else api.courses().then(setItems).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const unis = useMemo(() => ["All", ...new Set(items.map(c => c.university_name).filter(Boolean))].sort(), [items]);
  const faculties = useMemo(() => ["All", ...new Set(items.filter(c => uni === "All" || c.university_name === uni).map(c => c.faculty).filter(Boolean))].sort(), [items, uni]);

  const filtered = useMemo(() => items.filter(c =>
    (uni === "All" || c.university_name === uni) &&
    (faculty === "All" || c.faculty === faculty) &&
    (!query || `${c.name} ${c.university_name} ${c.faculty}`.toLowerCase().includes(query.toLowerCase()))
  ), [items, uni, faculty, query]);

  const grouped = useMemo(() => {
    const g = {};
    for (const c of filtered) {
      const u = c.university_name || "Other", f = c.faculty || "Other";
      g[u] ??= {}; g[u][f] ??= []; g[u][f].push(c);
    }
    return Object.entries(g).sort().map(([u, facs]) => ({
      uni: u, total: Object.values(facs).flat().length,
      faculties: Object.entries(facs).sort().map(([f, courses]) => ({
        faculty: f, courses: [...courses].sort((a, b) => (a.min_aps ?? 99) - (b.min_aps ?? 99))
      }))
    }));
  }, [filtered]);

  const isOpen = (key, i) => open[key] ?? i === 0;

  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">YOUR OPTIONS</span>
        <h1>{query ? `Results for "${query}"` : subjects.length ? "Courses you could qualify for" : "Courses matching your APS"}</h1>
        {!subjects.length && <p className="muted" style={{ marginTop: 8 }}>⚠️ APS match only — subject requirements NOT checked yet. Go to Check to verify Maths / English etc. with your real subjects.</p>}
        <p>{loading ? "Loading courses…" : `${filtered.length} of ${items.length} courses, grouped by university and faculty.`}</p>
      </div>

      <div className="filter-bar card">
        <label>Search<input value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. Law, Nursing, BCom" /></label>
        <label>University<select value={uni} onChange={e => { setUni(e.target.value); setFaculty("All"); }}>{unis.map(u => <option key={u}>{u}</option>)}</select></label>
        <label>Faculty<select value={faculty} onChange={e => setFaculty(e.target.value)}>{faculties.map(f => <option key={f}>{f}</option>)}</select></label>
        <label>Your APS<input type="number" min="0" max="42" value={aps} onChange={e => setAps(e.target.value)} placeholder="e.g. 28" /></label>
        <Button onClick={load}>Find matching courses</Button>
      </div>

      {error && <ErrorBox message={error} />}
      {loading ? <Loading /> : grouped.length ? grouped.map((g, gi) => (
        <div key={g.uni} className="uni-group">
          <button className="uni-header" onClick={() => setOpen(o => ({ ...o, [g.uni]: !isOpen(g.uni, gi) }))}>
            <h2>{g.uni}</h2><span>{g.total} courses {isOpen(g.uni, gi) ? "▾" : "▸"}</span>
          </button>
          {isOpen(g.uni, gi) && g.faculties.map(({ faculty: f, courses }) => {
            const key = `${g.uni}|${f}`, shown = visible[key] ?? PAGE;
            return (
              <div key={key}>
                <h3 className="faculty-heading">{f} <span className="muted">({courses.length})</span></h3>
                <div className="course-grid">
                  {courses.slice(0, shown).map(c => <CourseCard key={c.id} course={c} userAps={aps} userSubjects={subjects} />)}
                </div>
                {shown < courses.length && (
                  <div className="center-action">
                    <Button variant="light" onClick={() => setVisible(v => ({ ...v, [key]: shown + PAGE }))}>
                      Show more {f} ({courses.length - shown} left)
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )) : <Empty title="No courses found" text="Try clearing search or filters, or explore upgrade options." />}

      <div className="center-action"><Button to="/upgrade" variant="light" state={{ subjects, aps, dreamCourseName, targetResult }}>See my personal upgrade options</Button></div>
    </section>
  );
}