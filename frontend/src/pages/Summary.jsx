import { useState, useEffect } from "react";
import api from "../services/api";

function Summary() {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const generateSummary = async () => {
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await api.post("/summary");
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to generate summary. Please check if you have uploaded a PDF first."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Attempt auto-generation on load
    generateSummary();
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-2 text-left">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Document Summarizer
          </h1>
          <p className="text-slate-500 text-sm">
            Auto-generate reference study notes outlining key definitions, formulas, and concepts.
          </p>
        </div>
        <div className="flex gap-2">
          {summary && (
            <button
              onClick={copyToClipboard}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              {copied ? "Copied! ✓" : "Copy Notes"}
            </button>
          )}
          <button
            onClick={generateSummary}
            disabled={loading}
            className={`px-4 py-2 rounded-xl text-white font-medium text-xs transition-all cursor-pointer shadow-sm ${
              loading ? "bg-slate-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
            }`}
          >
            {loading ? "Summarizing..." : "Regenerate"}
          </button>
        </div>
      </header>

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="animate-pulse flex space-x-4">
            <div className="flex-1 space-y-4 py-1">
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded"></div>
                <div className="h-4 bg-slate-200 rounded w-5/6"></div>
              </div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              <div className="space-y-2">
                <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                <div className="h-4 bg-slate-200 rounded"></div>
              </div>
            </div>
          </div>
          <p className="text-sm text-slate-400 text-center animate-pulse">
            Analyzing document text chunks and compiling notes (Sentence Transformers & Gemini)...
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm flex items-center gap-3">
          <span>❌</span>
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Summary Content */}
      {!loading && summary && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
            {summary}
          </div>
        </div>
      )}

      {!loading && !summary && !error && (
        <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
          Click the "Summarize" button to compile study notes from your document.
        </div>
      )}
    </div>
  );
}

export default Summary;