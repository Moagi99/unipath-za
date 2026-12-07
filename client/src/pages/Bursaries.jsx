import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Loading, ErrorBox, Empty } from "../components/Ui.jsx";
import { ExternalLink, CalendarDays, Wallet } from "lucide-react";

const CLOSING_SOON_DAYS = 14;

function daysLeft(closingDate) {
  if (!closingDate) return null;
  const [y, m, d] = closingDate.split("-").map(Number);
  const close = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((close - today) / 86400000);
}

function statusOf(b) {
  const days = daysLeft(b.closing_date);
  if (days == null) return b.is_open ? "open" : "closed";
  if (days < 0) return "closed";
  if (days <= CLOSING_SOON_DAYS) return "closing-soon";
  return "open";
}

function statusLabel(b) {
  const days = daysLeft(b.closing_date);
  const status = statusOf(b);
  if (status === "closed") return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (status === "closing-soon") return `Closing soon · ${days} days left`;
  return "Open";
}

export default function Bursaries() {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .bursaries()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return data
      .filter((b) => !open || statusOf(b) !== "closed")
      .filter((b) =>
        `${b.name} ${b.provider || ""} ${b.eligibility_notes || ""} ${b.amount || ""}`
          .toLowerCase()
          .includes(q),
      )
      .sort((a, b) => {
        const da = daysLeft(a.closing_date);
        const db = daysLeft(b.closing_date);
        const aClosed = statusOf(a) === "closed";
        const bClosed = statusOf(b) === "closed";
        if (aClosed !== bClosed) return aClosed ? 1 : -1;
        if (da == null && db == null) return a.name.localeCompare(b.name);
        if (da == null) return 1;
        if (db == null) return -1;
        return da - db;
      });
  }, [data, open, search]);

  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">FUND YOUR FUTURE</span>
        <h1>Bursaries & funding</h1>
        <p>
          Look for funding that could help with tuition, books and living costs.
          Open bursaries are sorted by nearest closing date.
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
          {filtered.map((b) => {
            const status = statusOf(b);
            const isDirectory = (b.link || "").includes("zabursaries.co.za");
            return (
              <article className="card bursary-card" key={b.id}>
                <div className="course-top">
                  <span className="pill">
                    <Wallet size={14} /> Funding
                  </span>
                  <span
                    className={
                      status === "closed"
                        ? "status-closed"
                        : status === "closing-soon"
                          ? "status-closing-soon"
                          : "status-open"
                    }
                  >
                    {statusLabel(b)}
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
                    ? new Date(b.closing_date + "T00:00:00").toLocaleDateString(
                        "en-ZA",
                        { day: "numeric", month: "short", year: "numeric" },
                      )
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
                    {isDirectory ? "View details" : "Apply / view"}{" "}
                    <ExternalLink size={15} />
                  </a>
                )}
              </article>
            );
          })}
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