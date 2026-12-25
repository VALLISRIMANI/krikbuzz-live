import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../context/useAuth";
import { getMatches } from "../services/matchService";

function MatchCard({ match }) {
  const status = match.status || "scheduled";
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-orange-500 transition">
      <div className="flex justify-between items-center mb-5 gap-3">
        <span className="text-sm text-slate-400">{match.name || "Cricket Match"}</span>
        <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-orange-400 uppercase">{status.replaceAll("_", " ")}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 text-center">
        <h3 className="text-xl font-bold">{match.team1 || "Team 1"}</h3>
        <h3 className="text-xl font-bold">{match.team2 || "Team 2"}</h3>
      </div>
      <div className="text-center text-slate-500 text-sm my-5">VS</div>
      {match.status === "live" && (
        <p className="text-center text-slate-300 text-sm mb-3">
          {match.batting_team || match.team1}: {match.total_runs ?? 0}/{match.wickets ?? 0} ({Math.floor(Number(match.legal_balls || 0) / 6)}.{Number(match.legal_balls || 0) % 6})
        </p>
      )}
      {match.winner_team && <p className="text-center text-green-400 text-sm mb-3">Winner: {match.winner_team}</p>}
      <Link to={`/matches/${match.slug}`} className="block text-center bg-orange-500 hover:bg-orange-600 rounded-lg py-2 font-semibold">View Match</Link>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMatches = async () => {
    setLoading(true);
    setError("");
    try {
      setMatches(await getMatches());
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load matches.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getMatches()
      .then(data => { if (active) setMatches(data); })
      .catch(err => { if (active) setError(err.response?.data?.message || "Unable to load matches."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const liveMatches = matches.filter(match => match.status === "live");

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Cricket Dashboard</h1>
            <p className="text-slate-400 mt-2">Follow matches and stay updated.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user?.role === "admin" && <Link to="/admin/matches/new" className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg font-semibold">+ Create Match</Link>}
            <button onClick={fetchMatches} disabled={loading} className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2 rounded-lg">{loading ? "Refreshing..." : "Refresh Matches"}</button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><p className="text-slate-400">Total Matches</p><h2 className="text-3xl font-bold mt-2">{matches.length}</h2></div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><p className="text-slate-400">Live Matches</p><h2 className="text-3xl font-bold text-green-400 mt-2">{liveMatches.length}</h2></div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5"><p className="text-slate-400">Completed Matches</p><h2 className="text-3xl font-bold mt-2">{matches.filter(match => match.status === "completed").length}</h2></div>
        </div>

        <h2 className="text-2xl font-semibold mb-5">All Matches</h2>
        {loading ? <p className="text-slate-400">Loading matches...</p> : error ? (
          <div className="bg-red-950 text-red-300 p-4 rounded-lg">{error}<button onClick={fetchMatches} className="underline ml-3">Retry</button></div>
        ) : matches.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
            <p className="text-slate-300">No matches available yet.</p>
            {user?.role === "admin" && <Link to="/admin/matches/new" className="inline-block mt-4 text-orange-400 hover:underline">Create the first match</Link>}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">{matches.map(match => <MatchCard key={match.slug} match={match} />)}</div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
