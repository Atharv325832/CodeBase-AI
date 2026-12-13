import { useState } from "react";
import { useParams } from "react-router-dom";
import { askRepositoryQuestion } from "../services/chatService";

const suggestions = [
  "How does user authentication work?",
  "Explain the backend architecture.",
  "Where are API routes defined?",
  "How does the database connection work?",
];

export default function RepositoryChat({ onSourceClick }) {
  const { repositoryId } = useParams();

  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (customQuery) => {
    const question = (customQuery ?? query).trim();
    if (!question || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: question },
    ]);
    setQuery("");
    setLoading(true);

    try {
      const response = await askRepositoryQuestion(repositoryId, question);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.answer,
          sources: response.sources || [],
        },
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: error.response?.data?.message ||
            "Something went wrong. Please try again.",
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

      {/* Header */}
      <div className="p-5 md:p-6 border-b border-slate-100 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-2xl">
          ✨
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            AI Repository Assistant
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Ask questions and understand your codebase.
          </p>
        </div>
        <span className="ml-auto hidden sm:flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-full">
          ● Ready
        </span>
      </div>

      {/* Messages */}
      <div className="min-h-[350px] max-h-[600px] overflow-y-auto p-4 md:p-6 space-y-5 bg-[#fcfcfe]">

        {messages.length === 0 ? (
          <div className="min-h-[320px] flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-violet-100 flex items-center justify-center text-3xl mb-4">
              ✨
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              What would you like to understand?
            </h3>
            <p className="text-sm text-slate-500 mt-2 max-w-md">
              Ask about your repository. I'll retrieve relevant code
              and explain how it works.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-7 w-full max-w-2xl">
              {suggestions.map((item) => (
                <button
                  key={item}
                  onClick={() => setQuery(item)}
                  className="text-left p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-violet-300 hover:bg-violet-50 transition"
                >
                  <span className="text-violet-600 mr-2">✦</span>
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              {message.role === "assistant" && (
                <div className="w-9 h-9 shrink-0 rounded-xl bg-violet-100 flex items-center justify-center">
                  ✨
                </div>
              )}

              <div className="max-w-[90%] md:max-w-[80%] min-w-0">
                <div className={`p-4 rounded-2xl text-sm leading-7 whitespace-pre-wrap break-words ${message.role === "user"
                  ? "bg-slate-900 text-white rounded-tr-sm"
                  : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm"
                  }`}>
                  {message.content}
                </div>

                {/* Retrieved Sources */}
                {message.role === "assistant" && message.sources?.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-bold text-slate-800 mb-3">
                      📚 Retrieved Sources ({message.sources.length})
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-3">
                      {message.sources.map((source) => (
                        <div
                          key={source._id}
                          onClick={() => onSourceClick(source)}
                          className="cursor-pointer bg-white border border-slate-200 rounded-xl p-4 min-w-0 hover:border-violet-400 hover:shadow-sm transition"
                        >
                          <p className="text-sm font-semibold text-slate-800 break-all">
                            📄 {source.filePath}
                          </p>
                          <p className="text-xs text-slate-400 mt-2">
                            Lines {source.startLine}–{source.endLine}
                          </p>
                          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between">
                            <span className="text-xs text-slate-400">
                              Similarity
                            </span>
                            <span className="text-xs font-semibold text-violet-700">
                              {(source.score * 100).toFixed(1)}%
                            </span>

                          </div>
                        </div>

                      ))}
                    </div>
                  </div>
                )}
              </div>

              {message.role === "user" && (
                <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-200 flex items-center justify-center">
                  👤
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center">
              ✨
            </div>
            <div className="bg-white border rounded-xl p-4 text-sm text-slate-500 animate-pulse">
              Analyzing your repository...
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 md:p-5 border-t border-slate-100">
        <div className="flex gap-3 items-center bg-slate-50 border rounded-xl p-2 focus-within:border-violet-400 transition">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={loading}
            placeholder="Ask anything about your repository..."
            className="flex-1 min-w-0 bg-transparent px-3 py-2 outline-none text-sm text-slate-800"
          />

          <button
            onClick={() => handleSend()}
            disabled={!query.trim() || loading}
            className="bg-slate-900 hover:bg-violet-700 text-white px-5 py-3 rounded-lg text-sm font-semibold transition disabled:opacity-40"
          >
            {loading ? "Thinking..." : "Send ↑"}
          </button>
        </div>

        <p className="text-center text-xs text-slate-400 mt-3">
          AI-generated answers are based on retrieved repository code.
        </p>
      </div>
    </div>
  );
}
