import { useState, useEffect } from "react";
import api from "../services/api";

function Quiz() {
  const [rawQuiz, setRawQuiz] = useState("");
  const [questions, setQuestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionIdx: selectedOption }
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateQuiz = async () => {
    setLoading(true);
    setError(null);
    setRawQuiz("");
    setQuestions([]);
    setActiveIdx(0);
    setSelectedAnswers({});
    setSubmitted(false);

    try {
      const res = await api.post("/quiz");
      const quizText = res.data.quiz;
      setRawQuiz(quizText);
      
      const parsed = parseQuizText(quizText);
      setQuestions(parsed);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to generate quiz. Verify if you have uploaded a PDF first."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateQuiz();
  }, []);

  const parseQuizText = (text) => {
    if (!text) return [];
    
    // Split into chunks by question headers
    const blocks = text.split(/(?=\d+\.\s+|Question\s*\d*:|Question:)/gi);
    const quizList = [];

    for (let block of blocks) {
      block = block.trim();
      if (!block) continue;

      const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
      if (lines.length < 5) continue;

      let question = "";
      let options = {};
      let correctAnswer = "";
      let questionLines = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.match(/^A\)/i) || line.match(/^A\.\s/i) || line.startsWith("A)")) {
          options.A = line.replace(/^A\)\s*|A\.\s*/i, "").trim();
        } else if (line.match(/^B\)/i) || line.match(/^B\.\s/i) || line.startsWith("B)")) {
          options.B = line.replace(/^B\)\s*|B\.\s*/i, "").trim();
        } else if (line.match(/^C\)/i) || line.match(/^C\.\s/i) || line.startsWith("C)")) {
          options.C = line.replace(/^C\)\s*|C\.\s*/i, "").trim();
        } else if (line.match(/^D\)/i) || line.match(/^D\.\s/i) || line.startsWith("D)")) {
          options.D = line.replace(/^D\)\s*|D\.\s*/i, "").trim();
        } else if (line.toLowerCase().includes("correct answer") || line.toLowerCase().startsWith("answer:")) {
          correctAnswer = line.replace(/correct answer:?|answer:?/gi, "").trim();
          correctAnswer = correctAnswer.replace(/[^A-D]/gi, "").toUpperCase();
        } else {
          if (Object.keys(options).length === 0) {
            questionLines.push(line);
          }
        }
      }

      question = questionLines.join(" ").replace(/^\d+\.\s*/, "").replace(/^Question:\s*/i, "").trim();

      if (Object.keys(options).length < 2) continue;

      quizList.push({
        question,
        options,
        correctAnswer: correctAnswer[0] || "A",
      });
    }

    return quizList;
  };

  const handleSelectOption = (option) => {
    if (submitted) return;
    setSelectedAnswers({
      ...selectedAnswers,
      [activeIdx]: option,
    });
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-2 text-left">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Practice Quizzes
          </h1>
          <p className="text-slate-500 text-sm">
            Assess your recall with AI-generated multiple choice questions.
          </p>
        </div>
        <button
          onClick={generateQuiz}
          disabled={loading}
          className={`px-4 py-2 rounded-xl text-white font-medium text-xs transition-all cursor-pointer shadow-sm ${
            loading ? "bg-slate-300 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"
          }`}
        >
          {loading ? "Generating..." : "Generate New Quiz"}
        </button>
      </header>

      {/* Loading State */}
      {loading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-purple-200 border-t-purple-600"></div>
          <p className="text-sm font-medium text-slate-600">
            Analyzing document text and building 10 unique practice questions...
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

      {/* Active Interactive Quiz */}
      {!loading && questions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Question view */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 flex flex-col justify-between min-h-[380px]">
            <div>
              {/* Question metadata */}
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">
                  Question {activeIdx + 1} of {questions.length}
                </span>
                {submitted && (
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      selectedAnswers[activeIdx] === questions[activeIdx].correctAnswer
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {selectedAnswers[activeIdx] === questions[activeIdx].correctAnswer
                      ? "Correct"
                      : `Incorrect (Answer is ${questions[activeIdx].correctAnswer})`}
                  </span>
                )}
              </div>

              {/* Question prompt */}
              <h2 className="text-lg font-bold text-slate-800 leading-snug">
                {questions[activeIdx].question}
              </h2>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3 mt-6">
                {Object.entries(questions[activeIdx].options).map(([optKey, optVal]) => {
                  const isSelected = selectedAnswers[activeIdx] === optKey;
                  const isCorrect = questions[activeIdx].correctAnswer === optKey;
                  
                  let optionStyles = "border-slate-200 hover:border-purple-300 hover:bg-slate-50/50";
                  if (isSelected) {
                    optionStyles = "bg-purple-50 border-purple-500 text-purple-900 font-medium";
                  }
                  if (submitted) {
                    if (isCorrect) {
                      optionStyles = "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                    } else if (isSelected && !isCorrect) {
                      optionStyles = "bg-rose-50 border-rose-500 text-rose-900 font-medium";
                    } else {
                      optionStyles = "opacity-60 border-slate-200";
                    }
                  }

                  return (
                    <button
                      key={optKey}
                      onClick={() => handleSelectOption(optKey)}
                      disabled={submitted}
                      className={`text-left p-3.5 rounded-xl border text-sm transition-all flex items-center gap-3 cursor-pointer ${optionStyles}`}
                    >
                      <span className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                        isSelected 
                          ? "bg-purple-600 text-white" 
                          : submitted && isCorrect
                          ? "bg-emerald-600 text-white"
                          : submitted && isSelected && !isCorrect
                          ? "bg-rose-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {optKey}
                      </span>
                      <span>{optVal}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prev / Next controls */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
              <button
                onClick={() => setActiveIdx(Math.max(0, activeIdx - 1))}
                disabled={activeIdx === 0}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                ⬅️ Back
              </button>
              {activeIdx < questions.length - 1 ? (
                <button
                  onClick={() => setActiveIdx(activeIdx + 1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                >
                  Next ➡️
                </button>
              ) : (
                !submitted && (
                  <button
                    onClick={() => setSubmitted(true)}
                    disabled={Object.keys(selectedAnswers).length < questions.length}
                    className={`px-5 py-2.5 rounded-xl text-white font-medium text-xs transition-all shadow-sm cursor-pointer ${
                      Object.keys(selectedAnswers).length < questions.length
                        ? "bg-slate-300 cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    Submit Quiz
                  </button>
                )
              )}
            </div>
          </div>

          {/* Right sidebar score & status */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 self-start">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">
              Quiz Overview
            </h3>

            {/* Scorecard */}
            {submitted ? (
              <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100 space-y-1">
                <span className="text-xs text-purple-600 font-bold uppercase tracking-wider">
                  Final Score
                </span>
                <p className="text-4xl font-extrabold text-slate-800">
                  {calculateScore()} / {questions.length}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {Math.round((calculateScore() / questions.length) * 100)}% Accuracy
                </p>
              </div>
            ) : (
              <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
                  Progress
                </span>
                <p className="text-2xl font-bold text-slate-700 mt-1">
                  {Object.keys(selectedAnswers).length} / {questions.length}
                </p>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Answer all questions to submit.
                </span>
              </div>
            )}

            {/* Question matrix navigation */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Question Index
              </span>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, idx) => {
                  const isSelected = selectedAnswers[idx] !== undefined;
                  const isActive = activeIdx === idx;
                  const isCorrect = submitted && selectedAnswers[idx] === questions[idx].correctAnswer;

                  let btnStyles = "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100";
                  if (isActive) {
                    btnStyles = "ring-2 ring-purple-500 bg-purple-50 border-purple-200 text-purple-700 font-bold";
                  } else if (submitted) {
                    btnStyles = isCorrect
                      ? "bg-emerald-500 border-emerald-500 text-white font-bold"
                      : "bg-rose-500 border-rose-500 text-white font-bold";
                  } else if (isSelected) {
                    btnStyles = "bg-purple-600 border-purple-600 text-white font-medium";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-9 w-9 rounded-lg border text-xs flex items-center justify-center transition-all cursor-pointer ${btnStyles}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fallback to raw text if parsing fails completely */}
      {!loading && rawQuiz && questions.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl">
            💡 **Static Reader Mode**: The generated quiz structure didn't fit the standard parser layout. We've rendered the full raw text quiz study guide for you below.
          </div>
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
            {rawQuiz}
          </div>
        </div>
      )}

      {!loading && !rawQuiz && !error && (
        <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
          Click the "Generate New Quiz" button to build multiple choice practice queries from your document.
        </div>
      )}
    </div>
  );
}

export default Quiz;
