
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { getMatches } from "../services/matchService";

function MatchCard({ match }) {
  const status = match.status || "scheduled";

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-orange-500 transition">
      <div className="flex justify-between items-center mb-5">
        <span className="text-sm text-slate-400">
          {match.name || "Cricket Match"}
        </span>

        <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-orange-400 uppercase">
          {status.replaceAll("_", " ")}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <h3 className="text-xl font-bold">
            {match.team1 || "Team 1"}
          </h3>
        </div>

        <div>
          <h3 className="text-xl font-bold">
            {match.team2 || "Team 2"}
          </h3>
        </div>
      </div>

      <div className="text-center text-slate-500 text-sm my-5">
        VS
      </div>

      {match.winner_team && (
        <p className="text-center text-green-400 text-sm mb-3">
          Winner: {match.winner_team}
        </p>
      )}

      <Link
        to={`/matches/${match.slug}`}
        className="block text-center bg-orange-500 hover:bg-orange-600 rounded-lg py-2 font-semibold"
      >
        View Match
      </Link>
    </div>
  );
}

function Dashboard() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Initial data loading
  useEffect(() => {
    let active = true;

    const loadMatches = async () => {
      try {
        const data = await getMatches();

        if (active) {
          setMatches(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load matches."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadMatches();

    return () => {
      active = false;
    };
  }, []);

  // Manual refresh
  const fetchMatches = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMatches();
      setMatches(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load matches."
      );
    } finally {
      setLoading(false);
    }
  };

  const liveMatches = matches.filter(
    (match) =>
      match.status === "live" ||
      match.status === "in_progress"
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Dashboard Heading */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Cricket Dashboard
            </h1>

            <p className="text-slate-400 mt-2">
              Follow matches and stay updated.
            </p>
          </div>

          <button
            onClick={fetchMatches}
            disabled={loading}
            className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 px-4 py-2 rounded-lg"
          >
            {loading ? "Refreshing..." : "Refresh Matches"}
          </button>
        </div>

        {/* Match Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400">
              Total Matches
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {matches.length}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400">
              Live Matches
            </p>

            <h2 className="text-3xl font-bold text-green-400 mt-2">
              {liveMatches.length}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400">
              Completed Matches
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {matches.filter(
                (m) => m.status === "completed"
              ).length}
            </h2>
          </div>

        </div>

        {/* All Matches */}
        <h2 className="text-2xl font-semibold mb-5">
          All Matches
        </h2>

        {loading ? (
          <p className="text-slate-400">
            Loading matches...
          </p>
        ) : error ? (
          <div className="bg-red-950 text-red-300 p-4 rounded-lg">
            {error}

            <button
              onClick={fetchMatches}
              className="underline ml-3"
            >
              Retry
            </button>
          </div>
        ) : matches.length === 0 ? (
          <p className="text-slate-400">
            No matches available.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
              />
            ))}
          </div>
        )}

      </main>
    </div>
  );
}

export default Dashboard;