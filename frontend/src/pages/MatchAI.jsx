import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import BackButton from "../components/layout/BackButton";
import { getAICommentary, askMatchQuestion } from "../services/aiService";

function MatchAI({ mode = "both" }) {
  const { matchId } = useParams();
  const [commentary, setCommentary] = useState("");
  const [commentaryLoading, setCommentaryLoading] = useState(false);
  const [commentaryError, setCommentaryError] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState("");

  const generateCommentary = async () => {
    setCommentaryLoading(true);
    setCommentaryError("");
    try {
      const result = await getAICommentary(matchId);
      setCommentary(result.commentary);
    } catch (error) {
      setCommentaryError(error.response?.data?.message || "Unable to generate commentary. Please try again.");
    } finally {
      setCommentaryLoading(false);
    }
  };

  const handleAskQuestion = async (event) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || asking) return;
    if (trimmedQuestion.length > 500) {
      setChatError("Question cannot exceed 500 characters.");
      return;
    }

    setAsking(true);
    setChatError("");
    setMessages(previous => [...previous, { id: `${Date.now()}-user`, role: "user", message: trimmedQuestion }]);
    setQuestion("");

    try {
      const result = await askMatchQuestion(matchId, trimmedQuestion);
      setMessages(previous => [...previous, { id: `${Date.now()}-model`, role: "model", message: result.answer }]);
    } catch (error) {
      setChatError(error.response?.data?.message || "Unable to get an answer. Please try again.");
    } finally {
      setAsking(false);
    }
  };

  const showCommentary = mode === "both" || mode === "commentary";
  const showChat = mode === "both" || mode === "chat";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <BackButton fallback="/ai" label="Back to AI features" />
        <div className="mb-8">
          <p className="text-orange-400 text-sm font-semibold">KRIKBUZZ AI</p>
          <h1 className="text-3xl font-bold mt-2">AI Match Assistant</h1>
          <p className="text-slate-400 mt-2">Match: {matchId}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to={`/ai/${encodeURIComponent(matchId)}/commentary`} className="text-sm rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700">AI Commentary</Link>
            <Link to={`/ai/${encodeURIComponent(matchId)}/chat`} className="text-sm rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700">Ask the Match</Link>
            <Link to={`/matches/${matchId}`} className="text-sm rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700">Match Centre</Link>
          </div>
        </div>

        {showCommentary && (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <h2 className="text-xl font-bold">AI Commentary</h2>
                <p className="text-slate-400 text-sm mt-1">Generate commentary using the latest match data.</p>
              </div>
              <button onClick={generateCommentary} disabled={commentaryLoading} className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 px-5 py-3 rounded-lg font-semibold">
                {commentaryLoading ? "Generating..." : "Generate Commentary"}
              </button>
            </div>
            {commentaryError && <p role="alert" className="bg-red-950 text-red-300 p-3 rounded-lg mt-5">{commentaryError}</p>}
            {commentary && <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 mt-6"><h3 className="text-orange-400 font-semibold mb-3">Krikbuzz AI says</h3><p className="text-slate-200 whitespace-pre-wrap leading-7">{commentary}</p></div>}
          </section>
        )}

        {showChat && (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold">Ask the Match</h2>
            <p className="text-slate-400 text-sm mt-1">Ask about the current score, wickets, overs or match situation.</p>
            <div className="h-96 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl p-4 mt-6 space-y-4">
              {messages.length === 0 && <div className="text-center text-slate-500 mt-24"><p className="font-semibold">Start a conversation</p><p className="text-sm mt-2">Example: What is the current score?</p></div>}
              {messages.map(item => (
                <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-xl p-4 ${item.role === "user" ? "bg-orange-600 text-white" : "bg-slate-800 text-slate-200"}`}>
                    <p className="text-xs font-semibold mb-2 opacity-75">{item.role === "user" ? "You" : "Krikbuzz AI"}</p>
                    <p className="whitespace-pre-wrap leading-6">{item.message}</p>
                  </div>
                </div>
              ))}
              {asking && <div className="text-slate-400 text-sm">Krikbuzz AI is thinking...</div>}
            </div>
            {chatError && <p role="alert" className="text-red-400 text-sm mt-3">{chatError}</p>}
            <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-3 mt-5">
              <input type="text" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask something about this match..." maxLength={500} disabled={asking} className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-orange-500" />
              <button type="submit" disabled={asking || !question.trim()} className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 px-6 py-3 rounded-lg font-semibold">{asking ? "Asking..." : "Ask AI"}</button>
            </form>
            <p className="text-xs text-slate-500 mt-2">Maximum 500 characters per question.</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default MatchAI;
