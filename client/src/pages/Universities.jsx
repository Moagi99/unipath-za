import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Loading, ErrorBox, Empty } from "../components/Ui.jsx";
import { ExternalLink, FileText, MapPin } from "lucide-react";

export default function Universities() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .universities()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      data.filter((u) =>
        `${u.name} ${u.province || ""}`
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
      ),
    [data, search],
  );

  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">EXPLORE CAMPUSES</span>
        <h1>South African universities</h1>
        <p>
          Start with the official university pages and confirm the latest course
          requirements.
        </p>
      </div>

      <input
        className="search-input"
        placeholder="Search universities or province…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : filtered.length ? (
        <div className="university-grid">
          {filtered.map((u) => (
            <article className="card university-card" key={u.id}>
              <div className="uni-mark">
                {u.name
                  .split(" ")
                  .map((x) => x[0])
                  .join("")
                  .slice(0, 3)}
              </div>
              <h3>{u.name}</h3>
              <p className="muted">
                <MapPin size={15} /> {u.province}
              </p>
              <div className="card-actions">
                {u.website_url && (
                  <a
                    className="btn btn-primary btn-small"
                    href={u.website_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Website <ExternalLink size={15} />
                  </a>
                )}
                {u.prospectus_url && (
                  <a
                    className="btn btn-light btn-small"
                    href={u.prospectus_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={15} /> Prospectus
                  </a>
                )}
                {u.application_url && (
                  <a
                    className="text-link"
                    href={u.application_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Apply online ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          message={search ? `No universities match "${search}".` : undefined}
        />
      )}
    </section>
  );
}
