import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Loading, ErrorBox, Empty } from "../components/Ui.jsx";
import { ExternalLink, CalendarDays, Wallet } from "lucide-react";

const CLOSING_SOON_DAYS = 14;
const PAGE = 12;

function daysLeft(closingDate) {
  if (!closingDate) return null;
  const [y, m, d] = closingDate.split("-").map(Number);
  const close = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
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
  const days = daysLeft(b.closing_date), status = statusOf(b);
  if (status === "closed") return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (status === "closing-soon") return `Closing soon · ${days} days left`;
  if (days != null) return `Open · ${days} days left`;
  return "Open";
}
function monthKey(b) {
  if (!b.closing_date) return "No closing date listed";
  return new Date(b.closing_date + "T00:00:00").toLocaleDateString("en-ZA", { month: "long", year: "numeric" });
}

function BursaryCard({ b }) {
  const status = statusOf(b);
  const isDirectory = (b.link || "").includes("zabursaries.co.za");
  return (
    <article className="card bursary-card">
      <div className="course-top">
        <span className="pill"><Wallet size={14} /> Funding</span>
        <span className={status === "closed" ? "status-closed" : status === "closing-soon" ? "status-closing-soon" : "status-open"}>
          {statusLabel(b)}
        </span>
      </div>
      <h3>{b.name}</h3>
      <p className="muted">{b.provider}</p>
      <strong className="bursary-amount">{b.amount || "Amount varies"}</strong>
      <p className="bursary-date">
        <CalendarDays size={16} /> Closing:{" "}
        {b.closing_date
          ? new Date(b.closing_date + "T00:00:00").toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })
          : "Check provider"}
      </p>
      <p className="course-desc">{b.eligibility_notes}</p>
      {b.link && (
        <a className="btn btn-primary btn-small" href={b.link} target="_blank" rel="noreferrer">
          {isDirectory ? "View details" : "Apply / view"} <ExternalLink size={15} />
        </a>
      )}
    </article>
  );
}

export default function Bursaries() {
  const [data, setData] = useState([]);
  const [openOnly, setOpenOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openGroups, setOpenGroups] = useState({});
  const [visible, setVisible] = useState({});

  useEffect(() => {
    api.bursaries().then(setData).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = data
      .filter(b => !openOnly || statusOf(b) !== "closed")
      .filter(b => `${b.name} ${b.provider || ""} ${b.eligibility_notes || ""} ${b.amount || ""}`.toLowerCase().includes(q))
      .sort((a, b) => (daysLeft(a.closing_date) ?? 99999) - (daysLeft(b.closing_date) ?? 99999));

    const soon = filtered.filter(b => statusOf(b) === "closing-soon");
    const closed = filtered.filter(b => statusOf(b) === "closed");
    const rest = filtered.filter(b => statusOf(b) === "open");
    const byMonth = {};
    for (const b of rest) (byMonth[monthKey(b)] ??= []).push(b);

    const result = [];
    if (soon.length) result.push({ title: "⏰ Closing soon", items: soon });
    for (const [title, items] of Object.entries(byMonth)) result.push({ title, items });
    if (closed.length) result.push({ title: "Closed", items: closed, closed: true });
    return { groups: result, total: filtered.length };
  }, [data, openOnly, search]);

  const isOpen = (g, i) => openGroups[g.title] ?? (!g.closed && i < 2);

  return (
    <section className="page container">
      <div className="page-heading">
        <span className="eyebrow">FUND YOUR FUTURE</span>
        <h1>Bursaries & funding</h1>
        <p>{loading ? "Loading bursaries…" : `${groups.total} bursaries, grouped by closing date. Start with closing soon.`}</p>
      </div>

      <input className="search-input" placeholder="Search bursaries, provider or field…"
        value={search} onChange={e => setSearch(e.target.value)} />

      <div className="filter-toggle">
        <button className={openOnly ? "active" : ""} onClick={() => setOpenOnly(true)}>Open bursaries</button>
        <button className={!openOnly ? "active" : ""} onClick={() => setOpenOnly(false)}>All bursaries</button>
      </div>

      {error && <ErrorBox message={error} />}
      {loading ? <Loading /> : groups.groups.length ? groups.groups.map((g, gi) => {
        const shown = visible[g.title] ?? PAGE;
        return (
          <div key={g.title} className="uni-group">
            <button className="uni-header" onClick={() => setOpenGroups(o => ({ ...o, [g.title]: !isOpen(g, gi) }))}>
              <h2>{g.title}</h2>
              <span>{g.items.length} bursaries {isOpen(g, gi) ? "▾" : "▸"}</span>
            </button>
            {isOpen(g, gi) && (
              <>
                <div className="bursary-grid">
                  {g.items.slice(0, shown).map(b => <BursaryCard key={b.id} b={b} />)}
                </div>
                {shown < g.items.length && (
                  <div className="center-action">
                    <button className="btn btn-light" onClick={() => setVisible(v => ({ ...v, [g.title]: shown + PAGE }))}>
                      Show more ({g.items.length - shown} left)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        );
      }) : (
        <Empty title={search ? "No matching bursaries" : "No bursaries listed"}
          text={search ? `No bursaries match "${search}". Try All bursaries.` : "Check provider websites for current funding opportunities."} />
      )}

      <p className="notice">Bursary dates and eligibility can change. Confirm details with the funding provider before applying.</p>
    </section>
  );
}
