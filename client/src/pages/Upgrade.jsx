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
  const targetResult = loc.state?.targetResult ?? null;
  const unmet = (targetResult?.breakdown || []).filter(x => !x.met);
  const requiredAps = targetResult?.required_aps ?? targetResult?.course?.min_aps ?? null;
  const apsGap = requiredAps != null && aps != null ? requiredAps - aps : null;
  const num = (v) => { const m = String(v ?? "").match(/\d+(\.\d+)?/); return m ? Number(m[0]) : null; };
  const level = (mark) => mark >= 80 ? 7 : mark >= 70 ? 6 : mark >= 60 ? 5 : mark >= 50 ? 4 : mark >= 40 ? 3 : mark >= 30 ? 2 : 1;
  // APS gained if each unmet subject is raised exactly to its minimum
  let apsGain = 0;
  unmet.forEach(x => {
    const have = num(x.your_result), need = num(x.minimum);
    if (have != null && need != null && need > have && need <= 100) apsGain += Math.max(0, level(need) - level(have));
  });
  const apsAfterSubjects = aps != null ? aps + apsGain : null;

  return (
    <section className="page container narrow">
      <div className="page-heading">
        <span className="eyebrow">YOUR PLAN B CAN BE A PLAN A</span>
        <h1>There's more than one way forward.</h1>
        <p>If you don't meet a course's requirements yet, you still have options. Take one step at a time.</p>
      </div>

      {subjects.length > 0 ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <h2 style={{ marginTop: 0 }}>What is blocking you{target ? ` for ${target}` : ""}?</h2>
          {targetResult ? (<>
            <p className="muted">Closest option checked: <b>{targetResult.course?.name}</b>{targetResult.course?.university_name ? ` at ${targetResult.course.university_name}` : ""}. Your APS is {aps}{requiredAps != null ? `, this course needs ${requiredAps}` : ""}.</p>
            {unmet.length > 0 ? (<>
              <h3>1. Subject requirements first</h3>
              <ul style={{ paddingLeft: 18 }}>
                {unmet.map((x, i) => {
                  const have = num(x.your_result), need = num(x.minimum);
                  return <li key={i} style={{ marginBottom: 6 }}><b>{x.requirement}:</b> you have {x.your_result}, needs {x.minimum}{have != null && need != null && need > have ? ` — short by ${need - have}%` : ""}. Raising it to the minimum is the first step{have != null && need != null && need <= 100 ? ` and would add ${Math.max(0, level(need) - level(have))} APS point(s)` : ""}.</li>;
                })}
              </ul>
            </>) : <p>✅ You meet the subject requirements for this course.</p>}
            {apsGap != null && apsGap > 0 ? (<>
              <h3>{unmet.length ? "2. Then your APS" : "Your APS"}</h3>
              <p>You are {apsGap} APS point(s) short.{apsGain > 0 ? ` Fixing the subject(s) above would take you to about APS ${apsAfterSubjects}, still ${Math.max(0, requiredAps - apsAfterSubjects)} short.` : ""}</p>
              {apsAfterSubjects != null && requiredAps - apsAfterSubjects > 5
                ? <p className="muted">That is a big gap for a rewrite alone. A related Higher Certificate or Diploma, or the same course at a university with a lower APS, is likely the faster route — see the options below.</p>
                : <p className="muted">To gain the remaining APS points, improve your lowest subjects next — small increases that cross a level boundary (40%, 50%, 60%, 70%, 80%) add a point each.</p>}
            </>) : apsGap != null ? <p>✅ Your APS meets this course. Focus only on the subject(s) above.</p> : null}
          </>) : (<>
            <p className="muted">Your APS is {aps}. Check a specific course first and we will show exactly which subject and APS gaps are blocking you.</p>
            <ul style={{ paddingLeft: 18 }}>
              {weakest.map(s => <li key={s.name} style={{ marginBottom: 6 }}><b>{s.name}: {s.mark}%</b>{Number(s.mark) < 50 ? " — below 50%, this blocks many courses that require it." : ""}</li>)}
            </ul>
          </>)}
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
