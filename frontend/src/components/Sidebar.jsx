import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import api from "../services/api";

function Sidebar({ collapsed, setCollapsed }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await api.get("/documents");
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error("Error fetching documents:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    // Poll documents every 15 seconds to keep sidebar up to date
    const interval = setInterval(fetchDocuments, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { path: "/", label: "Dashboard", icon: "📊" },
    { path: "/chat", label: "Study Chat", icon: "💬" },
    { path: "/summary", label: "Summarizer", icon: "📝" },
    { path: "/quiz", label: "Practice Quizzes", icon: "❓" },
    { path: "/flashcards", label: "Flashcards", icon: "🎴" },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-slate-900 text-slate-100 flex flex-col transition-all duration-300 ease-in-out border-r border-slate-800 z-50 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 h-16">
        {!collapsed && (
          <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
            🎓 StudyAssist
          </span>
        )}
        {collapsed && <span className="font-bold text-xl mx-auto">🎓</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer focus:outline-none"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "➡️" : "⬅️"}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-purple-600 text-white font-medium shadow-md shadow-purple-900/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              }`
            }
          >
            <span className="text-xl min-w-8">{item.icon}</span>
            {!collapsed && (
              <span className="text-sm font-medium transition-opacity duration-300">
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Uploaded Documents List */}
      <div className="border-t border-slate-800 p-4">
        {!collapsed ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                My Library
              </span>
              <button
                onClick={fetchDocuments}
                className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer"
                title="Refresh library"
              >
                🔄
              </button>
            </div>
            {loading && documents.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Loading library...</p>
            ) : documents.length === 0 ? (
              <p className="text-xs text-slate-500 italic bg-slate-800/40 p-2.5 rounded-lg border border-slate-800/50">
                No PDFs uploaded yet. Go to Dashboard to upload!
              </p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                {documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/50 border border-slate-800/30 text-xs text-slate-300 hover:bg-slate-800 transition-colors truncate"
                    title={doc}
                  >
                    <span>📄</span>
                    <span className="truncate flex-1">{doc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <span
              className="text-slate-500 text-xs cursor-pointer block hover:text-slate-300"
              onClick={() => setCollapsed(false)}
              title="Click to view documents"
            >
              📚
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
