import { useEffect, useState } from "react";
import {
  getLeaderboard,
  getMyRank,
} from "../../services/leaderboardService";

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const [leaderboardData, rankData] = await Promise.all([
          getLeaderboard(),
          getMyRank().catch(() => null),
        ]);

        setUsers(leaderboardData);
        setMyRank(rankData);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load leaderboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">
        Leaderboard
      </h2>

      {myRank && (
        <div className="bg-orange-950 border border-orange-900 rounded-lg p-4 mb-5">
          <p className="text-orange-300 text-sm">
            Your Rank
          </p>
          <p className="text-2xl font-bold">
            #{myRank.rank}
          </p>
          <p className="text-slate-300 text-sm">
            {myRank.total_points} points
          </p>
        </div>
      )}

      {loading ? (
        <p className="text-slate-400">Loading leaderboard...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : users.length === 0 ? (
        <p className="text-slate-400">
          No leaderboard entries yet.
        </p>
      ) : (
        <div className="space-y-3">
          {users.slice(0, 10).map((user) => (
            <div
              key={user.user_id}
              className="flex justify-between items-center border-b border-slate-800 pb-3"
            >
              <div>
                <p className="font-semibold">
                  #{user.rank} {user.name}
                </p>

                <p className="text-xs text-slate-400">
                  Correct: {user.correct_predictions} /{" "}
                  {user.total_predictions}
                </p>
              </div>

              <p className="text-orange-400 font-bold">
                {user.total_points} pts
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;