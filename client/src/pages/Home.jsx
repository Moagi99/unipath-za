import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/Ui.jsx";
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
              Know where you stand before you apply. Check your APS, understand
              course requirements and find study options that fit your marks.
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
              <ShieldCheck size={18} /> Free to use · No account needed
            </div>
          </div>
          <div className="hero-art">
            <div className="art-orbit orbit-one"></div>
            <div className="art-orbit orbit-two"></div>
            <div className="art-card">
              <div className="art-icon">
                <GraduationCapSafe />
              </div>
              <span className="art-small">YOUR APS</span>
              <strong>
                Ready for
                <br />
                what’s next?
              </strong>
              <div className="art-progress">
                <i />
              </div>
              <span className="art-foot">
                <CheckCircle2 size={16} /> Your future starts here
              </span>
            </div>
            <div className="float-tag tag-top">✓ Clear requirements</div>
            <div className="float-tag tag-bottom">🎓 Find your course</div>
          </div>
        </div>
      </section>
      <section className="container stats">
        <div>
          <strong>6</strong>
          <span>Universities</span>
        </div>
        <div>
          <strong>24+</strong>
          <span>Course options</span>
        </div>
        <div>
          <strong>R0</strong>
          <span>To check your APS</span>
        </div>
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
            <h3>Choose a course</h3>
            <p>
              Pick the qualification you want and see its entry requirements.
            </p>
          </div>
          <div className="step card">
            <span className="step-number">03</span>
            <CheckCircle2 />
            <h3>See your options</h3>
            <p>
              Find out if you meet the requirements and discover other courses.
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
