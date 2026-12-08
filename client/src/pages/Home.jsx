import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Building2,
  Wallet,
  ListChecks,
} from "lucide-react";
import { Button } from "../components/Ui.jsx";

const POPULAR = [
  { name: "MBChB (Medicine)", aps: "APS 36+" },
  { name: "LLB (Law)", aps: "APS 32+" },
  { name: "BCom", aps: "APS 30+" },
  { name: "BSc Engineering", aps: "APS 33+" },
  { name: "Teaching (BEd)", aps: "APS 26+" },
  { name: "Nursing", aps: "APS 27+" },
];

const UNIVERSITIES = ["UCT", "Wits", "University of Pretoria", "UJ", "UNISA", "TUT"];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <Sparkles size={15} /> YOUR FUTURE, MADE CLEAR
            </span>
            <h1>
              Will you get in?
              <br />
              <span>Check in 2 minutes.</span>
            </h1>
            <p className="hero-copy">
              Enter your matric marks once. UniPath ZA calculates your APS
              and checks you against 600+ real courses at 6 South African
              universities, using requirements verified from official
              prospectuses. See where you qualify, where you're close, and
              what to do next, before you apply.
            </p>
            <div className="hero-actions">
              <Button to="/check">
                Check if I qualify <ArrowRight size={18} />
              </Button>
              <Button to="/recommendations" variant="light">
                Browse courses
              </Button>
            </div>
            <div className="trust">
              <ShieldCheck size={18} /> Free to use · No account needed ·
              Official prospectus data
            </div>
          </div>
          <div className="hero-art">
            <div className="art-orbit orbit-one"></div>
            <div className="art-orbit orbit-two"></div>
            <div className="art-card">
              <div className="art-icon">
                <GraduationCapSafe />
              </div>
              <span className="art-small">EXAMPLE RESULT</span>
              <strong>
                Your APS: 34
                <br />
                BCom, UCT ✓
              </strong>
              <div className="art-progress">
                <i />
              </div>
              <span className="art-foot">
                <CheckCircle2 size={16} /> You qualify · Maths 65% ✓ English 60% ✓
              </span>
            </div>
            <div className="float-tag tag-top">✓ Clear requirements</div>
            <div className="float-tag tag-bottom">🎓 600+ courses checked</div>
          </div>
        </div>
      </section>

      <section className="container stats">
        <div>
          <strong>6</strong>
          <span>Universities</span>
        </div>
        <div>
          <strong>600+</strong>
          <span>Verified courses</span>
        </div>
        <div>
          <strong>Free</strong>
          <span>No account needed</span>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">WHAT UNIPATH ZA DOES</span>
          <h2>Everything you need to plan your application.</h2>
          <p>One place to check eligibility, compare options and find funding.</p>
        </div>
        <div className="steps">
          <div className="step card">
            <ListChecks />
            <h3>Check eligibility</h3>
            <p>
              Enter your marks once and instantly see every course you
              qualify for, plus how close you are to the rest, including
              subject requirements like Maths and English.
            </p>
            <Link to="/check">Check my APS <ArrowRight size={16} /></Link>
          </div>
          <div className="step card">
            <BookOpen />
            <h3>Browse 600+ courses</h3>
            <p>
              Minimum APS, subject requirements, faculty and duration for
              courses at UCT, Wits, UP, UJ, UNISA and TUT, verified against
              official prospectuses.
            </p>
            <Link to="/recommendations">Browse courses <ArrowRight size={16} /></Link>
          </div>
          <div className="step card">
            <Building2 />
            <h3>Compare universities</h3>
            <p>
              See how the same qualification differs across universities, so
              you can apply where your marks give you the best chance.
            </p>
            <Link to="/universities">View universities <ArrowRight size={16} /></Link>
          </div>
          <div className="step card">
            <Wallet />
            <h3>Find bursaries</h3>
            <p>
              Discover funding options for your chosen course and check what
              you need to apply.
            </p>
            <Link to="/bursaries">Find bursaries <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">POPULAR COURSES</span>
          <h2>Start with a course in mind.</h2>
          <p>Tap a course to check your marks against it.</p>
        </div>
        <div className="steps">
          {POPULAR.map((c) => (
            <Link key={c.name} to="/check" className="step card">
              <h3>{c.name}</h3>
              <p>{c.aps} · Check if you qualify</p>
            </Link>
          ))}
        </div>
        <p style={{ textAlign: "center", marginTop: 24 }}>
          {UNIVERSITIES.join(" · ")}
        </p>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2>Three steps. More confidence.</h2>
          <p>Make your next move with a clearer picture.</p>
        </div>
        <div className="steps">
          <div className="step card">
            <span className="step-number">01</span>
            <Search />
            <h3>Enter your marks</h3>
            <p>
              Add your subjects and marks. We calculate your APS without Life
              Orientation.
            </p>
          </div>
          <div className="step card">
            <span className="step-number">02</span>
            <BookOpen />
            <h3>See your results</h3>
            <p>
              Qualify, close, or not yet, for every course, with any subject
              gaps clearly shown.
            </p>
          </div>
          <div className="step card">
            <span className="step-number">03</span>
            <CheckCircle2 />
            <h3>Plan your application</h3>
            <p>
              Use official prospectus links, closing dates and backup options
              that fit your marks.
            </p>
          </div>
        </div>
        <div className="bottom-cta">
          <div>
            <h2>Your next step could be closer than you think.</h2>
            <p>Start with your marks. We’ll help you explore.</p>
          </div>
          <Button to="/check">
            Check my APS <ArrowRight size={18} />
          </Button>
        </div>
      </section>
    </>
  );
}
function GraduationCapSafe() {
  return <span style={{ fontSize: 42 }}>🎓</span>;
}