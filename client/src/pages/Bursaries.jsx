import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Loading, ErrorBox, Empty } from "../components/Ui.jsx";
import { ExternalLink, CalendarDays, Wallet } from "lucide-react";

export default function Bursaries() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .bursaries(open)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [open]);

  const filtered = useMemo(
    () =>
      data.filter((b) =>
        `${b.name} ${b.provider || ""} ${b.eligibility_notes || ""} ${b.amount || ""}`
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
      ),
    [data, search],
  );

  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">FUND YOUR FUTURE</span>
        <h1>Bursaries & funding</h1>
        <p>
          Look for funding that could help with tuition, books and living costs.
        </p>
      </div>

      <input
        className="search-input"
        placeholder="Search bursaries, provider or field…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filter-toggle">
        <button className={open ? "active" : ""} onClick={() => setOpen(true)}>
          Open bursaries
        </button>
        <button
          className={!open ? "active" : ""}
          onClick={() => setOpen(false)}
        >
          All bursaries
        </button>
      </div>

      {error && <ErrorBox message={error} />}
      {loading ? (
        <Loading />
      ) : filtered.length ? (
        <div className="bursary-grid">
          {filtered.map((b) => (
            <article className="card bursary-card" key={b.id}>
              <div className="course-top">
                <span className="pill">
                  <Wallet size={14} /> Funding
                </span>
                <span className={b.is_open ? "status-open" : "status-closed"}>
                  {b.is_open ? "Open" : "Closed"}
                </span>
              </div>
              <h3>{b.name}</h3>
              <p className="muted">{b.provider}</p>
              <strong className="bursary-amount">
                {b.amount || "Amount varies"}
              </strong>
              <p className="bursary-date">
                <CalendarDays size={16} /> Closing:{" "}
                {b.closing_date
                  ? new Date(b.closing_date).toLocaleDateString("en-ZA")
                  : "Check provider"}
              </p>
              <p className="course-desc">{b.eligibility_notes}</p>
              {b.link && (
                <a
                  className="btn btn-primary btn-small"
                  href={b.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  View bursary <ExternalLink size={15} />
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title={search ? "No matching bursaries" : "No bursaries listed"}
          text={
            search
              ? `No bursaries match "${search}". Try All bursaries.`
              : "Check provider websites for current funding opportunities."
          }
        />
      )}

      <p className="notice">
        Bursary dates and eligibility can change. Confirm details with the
        funding provider before applying.
      </p>
    </section>
  );
}
