import { useState } from "react";
import api from "../services/api";

function Chat() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [pages, setPages] = useState([]);

  const handleAsk = async () => {
    if (!question.trim()) return;

    try {
      const response = await api.post("/chat", {
        question: question,
      });

      setAnswer(response.data.answer);
      setPages(response.data.pages);
    } catch (error) {
      console.error(error);
      alert("Failed to get response from the server.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">AI Study Assistant</h1>

      <textarea
        className="w-full border rounded p-2"
        rows="4"
        placeholder="Ask a question..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button
        className="bg-blue-600 text-white px-4 py-2 rounded mt-3"
        onClick={handleAsk}
      >
        Ask
      </button>

      {answer && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold">Answer</h2>
          <p className="mt-2">{answer}</p>

          <h3 className="font-semibold mt-4">Sources</h3>
          <p>Pages: {pages.join(", ")}</p>
        </div>
      )}
    </div>
  );
}

export default Chat;