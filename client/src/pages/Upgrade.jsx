import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/Ui.jsx";
import { BookOpen, RefreshCw, Landmark, ArrowRight, Wallet } from "lucide-react";
import { calculateAPS } from "../lib/eligibility.js";

const options = [
  {
    icon: RefreshCw,
    title: "Improve your matric marks",
    text: "A rewrite or supplementary exam may help you meet subject and APS requirements. Check the current registration dates with the Department of Basic Education or your provincial education department.",
  },
  {
    icon: BookOpen,
    title: "Start with a bridging route",
    text: "A Higher Certificate or foundation programme can build the skills you need before moving into a degree. Confirm that the institution offers progression into your target qualification.",
  },
  {
    icon: Landmark,
    title: "Explore TVET colleges",
    text: "TVET programmes offer practical and career-focused learning in areas such as business, engineering and IT. Some qualifications can lead to further study.",
  },
];

export default function Upgrade() {
  const loc = useLocation();
  const subjects = (loc.state?.subjects ?? []).filter(s => s.name && s.mark !== "" && s.mark != null);
  const aps = loc.state?.aps ?? (subjects.length ? calculateAPS(subjects) : null);
  // Tailored: weakest subjects first, what +10% would do to APS
  const sorted = [...subjects].sort((a,b) => Number(a.mark) - Number(b.mark));
  const weakest = sorted.slice(0, 3);
  const target = loc.state?.dreamCourseName || loc.state?.courseName || "";

  return (
    <section className="page container narrow">
      <div className="page-heading">
        <span className="eyebrow">YOUR PLAN B CAN BE A PLAN A</span>
        <h1>There's more than one way forward.</h1>
        <p>If you don't meet a course's requirements yet, you still have options. Take one step at a time.</p>
      </div>

      {subjects.length > 0 ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>Your upgrade focus{target ? ` for ${target}` : ""}</h2>
          <p className="muted">Your APS is {aps}. These are your lowest marks — improving just one can unlock new courses.</p>
          <ul style={{ paddingLeft: 18 }}>
            {weakest.map(s => (
              <li key={s.name} style={{ marginBottom: 6 }}>
                <b>{s.name}: {s.mark}%</b> — raising it to {Math.min(100, Number(s.mark) + 10)}% would add APS points and help with courses needing {s.name} at 50%+.
                {String(s.name).toLowerCase().includes("math") || String(s.name).toLowerCase().includes("english") ? " This subject is required by most degrees, so it gives you the biggest return." : ""}
              </li>
            ))}
          </ul>
          <p className="muted" style={{ fontSize: 13 }}>Tip: Focus on ONE subject first — Maths or English unlocks the most courses. Don't try to rewrite everything at once.</p>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 16 }}>
          <p style={{ margin: 0 }}>To get a personal upgrade plan, <Link to="/check">check with your real marks first</Link> — we'll then show exactly which subject to improve.</p>
        </div>
      )}

      <div className="upgrade-list">
        {options.map((o, i) => (
          <article className="card upgrade-card" key={o.title}>
            <span className="upgrade-icon">{<o.icon size={24} />}</span>
            <div>
              <span className="step-label">OPTION {i + 1}</span>
              <h2>{o.title}</h2>
              <p>{o.text}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="nsfas-box">
        <span className="upgrade-icon"><Wallet size={24} /></span>
        <h2>Need help paying for studies?</h2>
        <p>See bursaries that match your course and marks — inside UniPath, no need to leave the app. NSFAS is listed there too, with its requirements.</p>
        <Button to="/bursaries">Find bursaries <ArrowRight size={17} /></Button>
        <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>Or visit the official <a href="https://www.nsfas.org.za/" target="_blank" rel="noreferrer">NSFAS website</a> directly.</p>
      </div>
      <div className="center-action">
        <Button to="/recommendations" variant="light">Explore courses I may qualify for</Button>
      </div>
    </section>
  );
}
