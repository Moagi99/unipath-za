import { Button } from "../components/Ui.jsx";
export default function NotFound() {
  return (
    <section className="page container narrow center">
      <h1>Page not found</h1>
      <p className="muted">Let’s get you back on track.</p>
      <Button to="/">Back home</Button>
    </section>
  );
}
