import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Summary from "./pages/Summary";
import Quiz from "./pages/Quiz";
import Flashcard from "./pages/Flashcard";

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-700 font-sans flex">
        {/* Navigation Sidebar */}
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

        {/* Adjust margin dynamically based on sidebar state */}
        <main
          className={`flex-1 min-h-screen transition-all duration-300 ease-in-out p-6 md:p-8 ${
            sidebarCollapsed ? "ml-20" : "ml-64"
          }`}
        >
          <div className="max-w-6xl mx-auto bg-white/40 p-4 md:p-6 rounded-3xl border border-slate-200/40 shadow-sm/5">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/summary" element={<Summary />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/flashcards" element={<Flashcard />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;