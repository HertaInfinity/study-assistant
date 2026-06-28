import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Upload from "../components/Upload";

function Home() {
  const [stats, setStats] = useState({ documents: [], totalChunks: 0 });
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await api.get("/documents");
      setStats({
        documents: response.data.documents || [],
        totalChunks: response.data.total_chunks || 0,
      });
    } catch (error) {
      console.error("Error fetching library statistics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const features = [
    {
      title: "Study Chat",
      desc: "Ask questions about your documents and get answers annotated with exact page citations.",
      icon: "💬",
      link: "/chat",
      color: "bg-blue-500",
    },
    {
      title: "Summarizer",
      desc: "Get auto-generated document outlines highlighting key ideas, definitions, and formulae.",
      icon: "📝",
      link: "/summary",
      color: "bg-amber-500",
    },
    {
      title: "Practice Quizzes",
      desc: "Test your knowledge with 10 dynamically generated multiple choice questions with grading.",
      icon: "❓",
      link: "/quiz",
      color: "bg-emerald-500",
    },
    {
      title: "Flashcards",
      desc: "Review core definitions and theories with interactive flipping question-and-answer study cards.",
      icon: "🎴",
      link: "/flashcards",
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto p-2">
      {/* Header section */}
      <header className="text-left space-y-2">
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight leading-none">
          Welcome back to Study Assistant!
        </h1>
        <p className="text-slate-500 text-lg">
          Upload any textbook, slides, or study papers in PDF, and study them interactively using AI.
        </p>
      </header>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Document Count
            </span>
            <p className="text-3xl font-extrabold text-slate-800 mt-2">
              {loading ? "..." : stats.documents.length}
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Total unique PDFs uploaded and indexed.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Indexed Chunks
            </span>
            <p className="text-3xl font-extrabold text-slate-800 mt-2">
              {loading ? "..." : stats.totalChunks}
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Chunks stored in the Chroma Vector DB.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              System Engine
            </span>
            <p className="text-xl font-bold text-slate-800 mt-2.5 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Gemini 2.5 Flash
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Embedding search and AI logic ready.
          </p>
        </div>
      </section>

      {/* Upload Zone */}
      <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200/60">
        <h2 className="text-xl font-bold text-slate-800 mb-4 text-left">
          Upload Study Material
        </h2>
        <Upload onUploadSuccess={fetchStats} />
      </section>

      {/* Features grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800 text-left">
          Explore Study Tools
        </h2>
        
        {stats.documents.length === 0 ? (
          <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500 text-sm">
            💡 Upload a study PDF above to unlock features like search, summaries, flashcards, and quizzes!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feat) => (
              <Link
                key={feat.title}
                to={feat.link}
                className="bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-purple-300 shadow-sm hover:shadow-md transition-all group text-left flex gap-4 cursor-pointer"
              >
                <div className={`p-4 rounded-xl text-3xl text-white ${feat.color} h-14 w-14 flex items-center justify-center shrink-0`}>
                  {feat.icon}
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-lg text-slate-800 group-hover:text-purple-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
