import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import BackButton from "../components/layout/BackButton";
import { getMatches } from "../services/matchService";

function AIHub() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [matches, setMatches] = useState([]);
  const [matchId, setMatchId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMatches()
      .then(data => {
        if (!active) return;
        setMatches(data);
        if (data.length) setMatchId(data[0].slug);
      })
      .catch(err => {
        if (active) setError(err.response?.data?.message || "Unable to load matches.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const openAI = (mode) => {
    if (!matchId) return;
    navigate(`/ai/${encodeURIComponent(matchId)}/${mode}`);
  };

  const preferredMode = searchParams.get("mode") === "chat" ? "chat" : "commentary";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <BackButton />
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8">
          <p className="text-orange-400 text-sm font-semibold">KRIKBUZZ AI</p>
          <h1 className="text-3xl font-bold mt-2">AI Match Features</h1>
          <p className="text-slate-400 mt-2 mb-7">Select a match to generate commentary or ask questions about its live data.</p>

          {loading ? <p className="text-slate-400">Loading matches...</p> : error ? (
            <p className="text-red-400">{error}</p>
          ) : matches.length === 0 ? (
            <p className="text-slate-400">No matches are available yet.</p>
          ) : (
            <>
              <label htmlFor="ai-match" className="block text-sm text-slate-300 mb-2">Select match</label>
              <select id="ai-match" value={matchId} onChange={event => setMatchId(event.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 mb-6">
                {matches.map(match => <option key={match.slug} value={match.slug}>{match.name} — {match.team1} vs {match.team2}</option>)}
              </select>

              <div className="grid sm:grid-cols-2 gap-4">
                <button onClick={() => openAI("commentary")} className={`rounded-xl p-5 text-left border ${preferredMode === "commentary" ? "border-orange-500 bg-orange-950/40" : "border-slate-700 bg-slate-800"} hover:border-orange-500`}>
                  <span className="block text-xl font-semibold">AI Commentary</span>
                  <span className="block text-sm text-slate-400 mt-2">Generate commentary from the latest scoreboard.</span>
                </button>
                <button onClick={() => openAI("chat")} className={`rounded-xl p-5 text-left border ${preferredMode === "chat" ? "border-orange-500 bg-orange-950/40" : "border-slate-700 bg-slate-800"} hover:border-orange-500`}>
                  <span className="block text-xl font-semibold">Ask the Match</span>
                  <span className="block text-sm text-slate-400 mt-2">Ask questions about scores, wickets and match situation.</span>
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default AIHub;
