import { useState } from "react";

function ChatBox({ messages, loading }) {
  const [activeSource, setActiveSource] = useState(null);

  return (
    <div className="flex flex-col space-y-6 w-full max-w-4xl mx-auto">
      <div className="space-y-4 min-h-[250px] bg-slate-50/50 rounded-2xl p-4 md:p-6 border border-slate-200/50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[200px] text-slate-400 space-y-2">
            <span className="text-4xl">💬</span>
            <p className="text-sm font-medium">Ask any question to begin researching.</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col space-y-2 max-w-[85%] ${
                msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              {/* Sender Name */}
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider px-1">
                {msg.sender === "user" ? "You" : "Study Assistant"}
              </span>

              {/* Message Content */}
              <div
                className={`p-4 rounded-2xl border text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  msg.sender === "user"
                    ? "bg-purple-600 border-purple-500 text-white rounded-tr-none"
                    : "bg-white border-slate-200 text-slate-800 rounded-tl-none"
                }`}
              >
                {msg.text}
              </div>

              {/* Sources / Citations */}
              {msg.sender === "assistant" && msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 w-full space-y-2">
                  <span className="text-xs font-semibold text-slate-400 block px-1">
                    📄 Sources Used:
                  </span>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {msg.sources.map((src, srcIdx) => (
                      <button
                        key={srcIdx}
                        onClick={() =>
                          setActiveSource(
                            activeSource?.idx === idx && activeSource?.srcIdx === srcIdx
                              ? null
                              : { idx, srcIdx, text: src.text, page: src.page, doc: src.source }
                          )
                        }
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                          activeSource?.idx === idx && activeSource?.srcIdx === srcIdx
                            ? "bg-purple-100 border-purple-300 text-purple-700 font-medium"
                            : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        <span>📄</span>
                        <span>
                          p. {src.page} ({src.source || "Document"})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex flex-col space-y-2 max-w-[80%] mr-auto items-start">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider px-1">
              Study Assistant
            </span>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center space-x-2">
              <span className="h-2 w-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="h-2 w-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="h-2 w-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Citations Preview Box */}
      {activeSource && (
        <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 text-left space-y-2 animate-fadeIn relative">
          <button
            onClick={() => setActiveSource(null)}
            className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
          >
            ✖
          </button>
          <div className="flex items-center gap-2">
            <span className="text-purple-700 font-bold text-xs uppercase tracking-wider">
              Citation Snippet
            </span>
            <span className="text-slate-500 text-xs">
              Page {activeSource.page} from {activeSource.doc}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed italic bg-white/70 p-3 rounded-lg border border-purple-100/50">
            "{activeSource.text}"
          </p>
        </div>
      )}
    </div>
  );
}

export default ChatBox;
