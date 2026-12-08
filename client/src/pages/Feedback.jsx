import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Star, Heart } from "lucide-react";
import { api } from "../api.js";
import { Button, ErrorBox } from "../components/Ui.jsx";

export default function Feedback() {
  const loc = useLocation();
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("suggestion");
  const [page, setPage] = useState(loc.state?.page ?? "general");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      await api.feedback({
        result_id: loc.state?.resultId ?? null,
        rating: rating || null,
        category, page,
        message: message.trim(),
        name: name.trim() || null,
        email: email.trim() || null,
      });
      setDone(true);
    } catch {
      setError("Could not send feedback. Please try again.");
    } finally { setBusy(false); }
  }

  if (done) return (
    <section className="page container narrow">
      <div className="card feedback-thanks">
        <Heart size={44} />
        <h1>Thank you!</h1>
        <p>Your thoughts are very valuable to us. Every suggestion, bug report
        and criticism helps make UniPath ZA better for the next learner
        planning their future.</p>
        <p className="muted">We read every submission.</p>
        <Button to="/">Back to home</Button>
      </div>
    </section>
  );

  return (
    <section className="page container narrow">
      <div className="page-heading">
        <span className="eyebrow">FEEDBACK</span>
        <h1>Help us improve UniPath ZA</h1>
        <p>Spotted wrong course data, a bug, or have an idea? Tell us.
        Feedback from a result is linked to that result ticket so we can trace and fix issues.</p>
      </div>
      <form className="card feedback-form" onSubmit={submit}>
        <label>How would you rate your experience?</label>
        <div className="stars">
          {[1,2,3,4,5].map(n => (
            <button type="button" key={n} aria-label={`${n} stars`}
              className={n <= rating ? "star active" : "star"}
              onClick={() => setRating(n)}>
              <Star size={30} fill={n <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <label>Category
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="suggestion">Suggestion</option>
            <option value="bug">Bug</option>
            <option value="course_data">Wrong course data</option>
            <option value="usability">Hard to use</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>Which page?
          <select value={page} onChange={e => setPage(e.target.value)}>
            <option value="general">General</option>
            <option value="home">Home</option>
            <option value="check">Check eligibility</option>
            <option value="courses">Courses</option>
            <option value="universities">Universities</option>
            <option value="bursaries">Bursaries</option>
          </select>
        </label>
        <label>Your feedback *
          <textarea required minLength={5} maxLength={2000} rows={5}
            value={message} onChange={e => setMessage(e.target.value)}
            placeholder="What worked, what didn't, what should we improve?" />
        </label>
        <label>Name (optional)
          <input value={name} onChange={e => setName(e.target.value)} />
        </label>
        <label>Email (optional, if we may reply)
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        {error && <ErrorBox message={error} />}
        <Button disabled={busy}>{busy ? "Sending…" : "Send feedback"}</Button>
      </form>
    </section>
  );
}
