import { useState, useEffect } from "react";
import api from "../services/api";

function Flashcard() {
  const [rawCards, setRawCards] = useState("");
  const [cards, setCards] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateFlashcards = async () => {
    setLoading(true);
    setError(null);
    setRawCards("");
    setCards([]);
    setActiveIdx(0);
    setFlipped(false);

    try {
      const res = await api.post("/flashcards");
      const text = res.data.flashcards;
      setRawCards(text);

      const parsed = parseFlashcardsText(text);
      setCards(parsed);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to generate flashcards. Make sure you have uploaded a PDF first."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateFlashcards();
  }, []);

  const parseFlashcardsText = (text) => {
    if (!text) return [];

    // Split text by lines and locate Q: and A:
    const cardsList = [];
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

    let currentQ = "";
    let currentA = "";

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.match(/^q:\s*/i) || line.toLowerCase().startsWith("question:") || line.toLowerCase().startsWith("q.")) {
        // If we already have a QA pair, push it
        if (currentQ && currentA) {
          cardsList.push({ question: currentQ, answer: currentA });
          currentQ = "";
          currentA = "";
        }
        currentQ = line.replace(/^q:\s*|question:\s*|q\.\s*/i, "").trim();
      } else if (line.match(/^a:\s*/i) || line.toLowerCase().startsWith("answer:") || line.toLowerCase().startsWith("a.")) {
        currentA = line.replace(/^a:\s*|answer:\s*|a\.\s*/i, "").trim();
      } else {
        // If it's a continuing line
        if (currentQ && !currentA) {
          currentQ += " " + line;
        } else if (currentQ && currentA) {
          currentA += " " + line;
        }
      }
    }

    // Push the final card if it exists
    if (currentQ && currentA) {
      cardsList.push({ question: currentQ, answer: currentA });
    }

    return cardsList;
  };

  const handleNext = () => {
    setFlipped(false);
    // Delay slightly to let the flip animation finish
    setTimeout(() => {
      setActiveIdx((prev) => Math.min(cards.length - 1, prev + 1));
    }, 150);
  };

  const handlePrev = () => {
    setFlipped(false);
    setTimeout(() => {
      setActiveIdx((prev) => Math.max(0, prev - 1));
    }, 150);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-2 text-left">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Interactive Flashcards
          </h1>
          <p className="text-slate-500 text-sm">
            Flip cards to self-test core terms and ideas. Use spacebar or click to flip.
          </p>
        </div>
        <button
          onClick={generateFlashcards}
          disabled={loading}
          className={`px-4 py-2 rounded-xl text-white font-medium text-xs transition-all cursor-pointer shadow-sm ${
            loading ? "bg-slate-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
          }`}
        >
          {loading ? "Generating..." : "Generate Cards"}
        </button>
      </header>

      {/* Loading */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-200 border-t-purple-600"></div>
          <p className="text-sm font-medium text-slate-600">
            Synthesizing key definitions and terms into 15 flashcards...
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

      {/* Card Deck Deck view */}
      {!loading && cards.length > 0 && (
        <div className="flex flex-col items-center space-y-6">
          {/* Card Container */}
          <div
            onClick={() => setFlipped(!flipped)}
            className="w-full max-w-lg h-72 cursor-pointer group [perspective:1000px]"
          >
            <div
              className={`relative w-full h-full text-center transition-transform duration-500 [transform-style:preserve-3d] rounded-3xl border border-slate-200 shadow-sm ${
                flipped ? "[transform:rotateY(180deg)]" : ""
              }`}
            >
              {/* CARD FRONT: Question */}
              <div className="absolute inset-0 w-full h-full p-8 flex flex-col justify-between rounded-3xl bg-white [backface-visibility:hidden]">
                <div className="flex items-center justify-between text-xs text-purple-600 font-bold uppercase tracking-wider">
                  <span>Question Card</span>
                  <span>{activeIdx + 1} / {cards.length}</span>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <h2 className="text-xl font-bold text-slate-800 leading-snug">
                    {cards[activeIdx].question}
                  </h2>
                </div>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                  Click to Flip
                </span>
              </div>

              {/* CARD BACK: Answer */}
              <div className="absolute inset-0 w-full h-full p-8 flex flex-col justify-between rounded-3xl bg-slate-900 text-slate-100 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="flex items-center justify-between text-xs text-purple-400 font-bold uppercase tracking-wider">
                  <span>Answer Reference</span>
                  <span>{activeIdx + 1} / {cards.length}</span>
                </div>
                <div className="flex-1 flex items-center justify-center overflow-y-auto px-1 py-3 text-left">
                  <p className="text-base text-slate-200 leading-relaxed font-medium">
                    {cards[activeIdx].answer}
                  </p>
                </div>
                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider block">
                  Click to See Question
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-6">
            <button
              onClick={handlePrev}
              disabled={activeIdx === 0}
              className="h-10 w-10 flex items-center justify-center rounded-full bg-white hover:bg-slate-100 active:scale-95 border border-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-sm"
              title="Previous card"
            >
              ⬅️
            </button>
            <span className="text-xs font-semibold text-slate-500">
              Card {activeIdx + 1} of {cards.length}
            </span>
            <button
              onClick={handleNext}
              disabled={activeIdx === cards.length - 1}
              className="h-10 w-10 flex items-center justify-center rounded-full bg-white hover:bg-slate-100 active:scale-95 border border-slate-200 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer shadow-sm"
              title="Next card"
            >
              ➡️
            </button>
          </div>
        </div>
      )}

      {/* Fallback to raw text if parsing fails completely */}
      {!loading && rawCards && cards.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
            💡 **Static Reader Mode**: The generated study guide didn't map to card format. The full raw reference outline is displayed below.
          </div>
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
            {rawCards}
          </div>
        </div>
      )}

      {!loading && !rawCards && !error && (
        <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
          Click the "Generate Cards" button to compile question-answer cards for this document.
        </div>
      )}
    </div>
  );
}

export default Flashcard;
