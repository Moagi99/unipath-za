import { Link } from "react-router-dom";
import { Button } from "../components/Ui.jsx";
import { BookOpen, RefreshCw, Landmark, ArrowRight } from "lucide-react";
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
  return (
    <section className="page container narrow">
      <div className="page-heading">
        <span className="eyebrow">YOUR PLAN B CAN BE A PLAN A</span>
        <h1>There’s more than one way forward.</h1>
        <p>
          If you don’t meet a course’s requirements yet, you still have options.
          Take one step at a time.
        </p>
      </div>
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
        <h2>Need help paying for studies?</h2>
        <p>
          Check NSFAS funding rules, application dates and eligible institutions
          on the official website.
        </p>
        <a
          href="https://www.nsfas.org.za/"
          target="_blank"
          rel="noreferrer"
          className="btn btn-primary"
        >
          Visit NSFAS <ArrowRight size={17} />
        </a>
      </div>
      <div className="center-action">
        <Button to="/recommendations" variant="light">
          Explore courses I may qualify for
        </Button>
      </div>
    </section>
  );
}
