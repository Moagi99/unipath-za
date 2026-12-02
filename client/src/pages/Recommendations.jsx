import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../api.js";
import { CourseCard, Loading, ErrorBox, Empty } from "../components/Ui.jsx";
import { Button } from "../components/Ui.jsx";
export default function Recommendations() {
  const loc = useLocation();
  const [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [aps, setAps] = useState(loc.state?.aps ?? ""),
    [subjects, setSubjects] = useState(loc.state?.subjects ?? []);
  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await api.recommendations({
        aps: Number(aps) || 0,
        subjects,
      });
      setItems(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (loc.state?.aps) load();
    else
      api
        .courses()
        .then(setItems)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
  }, []);
  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">YOUR OPTIONS</span>
        <h1>Courses you could qualify for</h1>
        <p>Explore courses that match your APS and subject marks.</p>
      </div>
      <div className="filter-bar card">
        <label>
          Your APS
          <input
            type="number"
            min="0"
            max="42"
            value={aps}
            onChange={(e) => setAps(e.target.value)}
            placeholder="e.g. 28"
          />
        </label>
        <Button onClick={load}>Find matching courses</Button>
      </div>
      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : items.length ? (
        <div className="course-grid">
          {items.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      ) : (
        <Empty
          title="No courses found for these marks"
          text="Try a different course, or explore upgrade options to strengthen your application."
        />
      )}
      <div className="center-action">
        <Button to="/upgrade" variant="light">
          See upgrade options
        </Button>
      </div>
    </section>
  );
}
