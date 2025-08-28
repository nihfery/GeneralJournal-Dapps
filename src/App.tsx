import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Journal from "./pages/Journal";
import Docs from "./pages/Docs";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-black to-[#111] text-gray-100 font-sans">
        <Navbar />

        <main className="flex-1 pt-28">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/docs" element={<Docs />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}
