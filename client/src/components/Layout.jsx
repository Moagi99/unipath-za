import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { GraduationCap, Menu, X } from "lucide-react";

const links = [
  ["Check eligibility", "/check"],
  ["Courses", "/recommendations"],
  ["Universities", "/universities"],
  ["Bursaries", "/bursaries"],
  ["Feedback", "/feedback"],
];

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="header">
        <div className="container nav">
          <Link to="/" className="logo">
            <span className="logo-icon">
              <GraduationCap size={23} />
            </span>
            UniPath <b>ZA</b>
          </Link>

          <button
            className="menu-button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>

          <nav className={open ? "nav-links show" : "nav-links"}>
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
            <Link
              className="nav-cta"
              to="/check"
              onClick={() => setOpen(false)}
            >
              Check my APS
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full">{children}</main>

      <footer className="footer">
        <div className="container footer-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">
              <GraduationCap size={20} />
            </span>
            UniPath <b>ZA</b>
          </Link>
          <p>
            Always verify requirements on official university website - data
            based on official prospectuses. <Link to="/feedback">Give feedback</Link>
          </p>
          <small>
            Made to help you plan your next step. Course admission is decided by
            each institution.
          </small>
        </div>
      </footer>
    </div>
  );
}
