import { useState, useEffect } from "react";
import api from "../services/api";
import ChatBox from "../components/ChatBox";

function Chat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasDocs, setHasDocs] = useState(true);

  // Load chat history from localStorage
  useEffect(() => {
    const checkDocs = async () => {
      try {
        const response = await api.get("/documents");
        setHasDocs(response.data.documents && response.data.documents.length > 0);
      } catch (e) {
        console.error("Error checking document inventory:", e);
      }
    };
    
    checkDocs();

    const stored = localStorage.getItem("study_chat_history");
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
      } catch (err) {
        console.error("Error loading chat history:", err);
      }
    }
  }, []);

  // Save chat history to localStorage
  const saveHistory = (newMsgs) => {
    setMessages(newMsgs);
    localStorage.setItem("study_chat_history", JSON.stringify(newMsgs));
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!question.trim()) return;

    const userMsg = { sender: "user", text: question };
    const updatedMessages = [...messages, userMsg];
    saveHistory(updatedMessages);
    setQuestion("");
    setLoading(true);

    try {
      const response = await api.post("/chat", {
        question: userMsg.text,
      });

      const assistantMsg = {
        sender: "assistant",
        text: response.data.answer,
        sources: response.data.sources || [],
      };

      saveHistory([...updatedMessages, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errMsg = {
        sender: "assistant",
        text: error.response?.data?.detail || "Sorry, I encountered an error. Make sure you have uploaded a PDF document first.",
      };
      saveHistory([...updatedMessages, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear your chat history?")) {
      saveHistory([]);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-2">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="text-left">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Study Chat
          </h1>
          <p className="text-slate-500 text-sm">
            Ask questions, review citations, and search your uploaded knowledge base.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all cursor-pointer"
          >
            Clear History
          </button>
        )}
      </header>

      {/* Warning if no documents exist */}
      {!hasDocs && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl text-sm text-left">
          ⚠️ **No documents uploaded yet!** Please upload a PDF on the dashboard first to index it. Questions asked now will likely fail.
        </div>
      )}

      {/* Chat Messages Log */}
      <ChatBox messages={messages} loading={loading} />

      {/* Query Bar */}
      <form onSubmit={handleSend} className="flex items-center gap-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={loading}
          placeholder="Ask a question about your study PDF..."
          className="flex-1 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className={`px-5 py-3 rounded-2xl text-white font-medium text-sm transition-all cursor-pointer shadow-sm ${
            loading || !question.trim()
              ? "bg-slate-300 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700"
          }`}
        >
          {loading ? "Searching..." : "Ask"}
        </button>
      </form>
    </div>
  );
}

export default Chat;