import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import Home from "./pages/Home.jsx";
import Check from "./pages/Check.jsx";
import Recommendations from "./pages/Recommendations.jsx";
import Upgrade from "./pages/Upgrade.jsx";
import Bursaries from "./pages/Bursaries.jsx";
import Universities from "./pages/Universities.jsx";
import NotFound from "./pages/NotFound.jsx";
import Feedback from "./pages/Feedback.jsx";
export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<Check />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/upgrade" element={<Upgrade />} />
        <Route path="/bursaries" element={<Bursaries />} />
        <Route path="/universities" element={<Universities />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
