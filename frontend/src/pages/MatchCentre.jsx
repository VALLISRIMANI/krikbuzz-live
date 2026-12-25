import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import BackButton from "../components/layout/BackButton";
import { useAuth } from "../context/useAuth";

import {
  getMatchDetails,
  getMatchBalls,
  startMatchSimulation,
  stopMatchSimulation,
} from "../services/matchService";

import { createMatchSocket } from "../sockets/matchSocket";

import ChatPanel from "../components/match/ChatPanel";
import PredictionPanel from "../components/match/PredictionPanel";
import Leaderboard from "../components/match/Leaderboard";

// Normalize ball data from API and WebSocket
const normalizeBall = (payload) => {
  const ball =
    payload?.ball && typeof payload.ball === "object"
      ? payload.ball
      : payload;

  const batterRuns = Number(
    ball.runs_batter ?? ball.runsBatter ?? 0
  );

  const extras = Number(ball.extras ?? 0);

  return {
    ...ball,
    seq: ball.seq ?? ball.sequence,
    over_number: ball.over_number ?? ball.overNumber,
    ball_in_over: ball.ball_in_over ?? ball.ballInOver,
    total_runs:
      ball.total_runs ??
      ball.totalRuns ??
      ball.runs ??
      batterRuns + extras,
    is_wicket: ball.is_wicket ?? ball.isWicket ?? false,
    commentary: ball.commentary ?? "Delivery recorded",
  };
};

function MatchCentre() {
  const { matchId } = useParams();
  const { user } = useAuth();

  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [socket, setSocket] = useState(null);
  const [connection, setConnection] = useState("Connecting");

  const [simulationRunning, setSimulationRunning] = useState(false);
  const [simulationMessage, setSimulationMessage] = useState("");
  const [simulationLoading, setSimulationLoading] = useState(false);

  // Load match and connect WebSocket
  useEffect(() => {
    let active = true;
    let matchSocket;

    const loadMatch = async () => {
      try {
        setLoading(true);
        setError("");

        const [matchData, ballData] = await Promise.all([
          getMatchDetails(matchId),
          getMatchBalls(matchId),
        ]);

        if (!active) return;

        const normalizedBalls = ballData.map(normalizeBall);

        setMatch(matchData);
        setBalls(normalizedBalls);

        matchSocket = createMatchSocket();

        matchSocket.on("connect", () => {
          if (!active) return;

          setConnection("Connected");

          const lastSeq = normalizedBalls.length
            ? Math.max(
                ...normalizedBalls.map((ball) => Number(ball.seq) || 0)
              )
            : 0;

          matchSocket.emit(
            "join_match",
            { matchId, lastSeq },
            (result) => {
              if (!result?.success) {
                console.error("Match join failed:", result?.message);
              }
            }
          );
        });

        matchSocket.on("disconnect", () => {
          if (active) {
            setConnection("Disconnected");
          }
        });

        matchSocket.on("connect_error", () => {
          if (active) {
            setConnection("Connection error");
          }
        });

        // Receive new deliveries
        matchSocket.on("new_ball", (payload) => {
          if (!active) return;

          const ball = normalizeBall(payload);

          setBalls((previous) => {
            const exists = previous.some(
              (item) => String(item.seq) === String(ball.seq)
            );

            if (exists) return previous;

            return [...previous, ball].sort(
              (a, b) => Number(a.seq) - Number(b.seq)
            );
          });
        });

        // Refresh score
        matchSocket.on("score_update", async () => {
          if (!active) return;

          try {
            const updatedMatch = await getMatchDetails(matchId);

            if (active) {
              setMatch(updatedMatch);
            }
          } catch (err) {
            console.error("Score refresh failed:", err);
          }
        });

        // Simulation events
        matchSocket.on("simulation_started", () => {
          if (active) {
            setSimulationRunning(true);
            setSimulationMessage("Simulation started.");
          }
        });

        matchSocket.on("simulation_stopped", () => {
          if (active) {
            setSimulationRunning(false);
            setSimulationMessage("Simulation stopped.");
          }
        });

        if (active) {
          setSocket(matchSocket);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load match."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadMatch();

    return () => {
      active = false;

      if (matchSocket) {
        matchSocket.emit("leave_match", { matchId });
        matchSocket.disconnect();
      }

      setSocket(null);
    };
  }, [matchId]);

  // Start automatic simulation
  const handleStartSimulation = async () => {
    setSimulationLoading(true);
    setSimulationMessage("");

    try {
      const result = await startMatchSimulation(matchId);

      setSimulationRunning(true);
      setMatch(await getMatchDetails(matchId));
      setSimulationMessage(
        result?.message || "Simulation started successfully."
      );
    } catch (err) {
      setSimulationMessage(
        err.response?.data?.message || "Unable to start simulation."
      );
    } finally {
      setSimulationLoading(false);
    }
  };

  // Stop automatic simulation
  const handleStopSimulation = async () => {
    setSimulationLoading(true);
    setSimulationMessage("");

    try {
      const result = await stopMatchSimulation(matchId);

      setSimulationRunning(false);
      setSimulationMessage(
        result?.message || "Simulation stopped successfully."
      );
    } catch (err) {
      setSimulationMessage(
        err.response?.data?.message || "Unable to stop simulation."
      );
    } finally {
      setSimulationLoading(false);
    }
  };

  // Calculate overs
  const legalBalls = Number(match?.legal_balls || 0);
  const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <BackButton />

        {loading && (
          <p className="text-slate-400">Loading match...</p>
        )}

        {error && (
          <p className="bg-red-950 text-red-300 p-4 rounded-lg">
            {error}
          </p>
        )}

        {match && (
          <>
            {/* Match Heading */}
            <div className="flex flex-wrap justify-between gap-3 mb-6">

              <div>
                <p className="text-orange-400 text-sm uppercase">
                  {match.status}
                </p>

                <h1 className="text-3xl font-bold mt-2">
                  {match.name}
                </h1>
              </div>

              {/* Socket and Admin Controls */}
              <div className="flex flex-col items-end gap-3">

                <span className="text-sm text-slate-400">
                  Socket: {connection}
                </span>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/ai/${encodeURIComponent(matchId)}/commentary`} className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sm">AI Commentary</Link>
                  <Link to={`/ai/${encodeURIComponent(matchId)}/chat`} className="bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sm">Ask AI</Link>
                </div>

                {user?.role === "admin" && (
                  <div className="flex gap-2">

                    <button
                      onClick={handleStartSimulation}
                      disabled={
                        simulationLoading || simulationRunning
                      }
                      className="bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold"
                    >
                      {simulationLoading
                        ? "Please wait..."
                        : "Start Simulation"}
                    </button>

                    <button
                      onClick={handleStopSimulation}
                      disabled={
                        simulationLoading || !simulationRunning
                      }
                      className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-semibold"
                    >
                      {simulationLoading
                        ? "Please wait..."
                        : "Stop Simulation"}
                    </button>

                  </div>
                )}

                {simulationMessage && (
                  <p className="text-xs text-orange-400">
                    {simulationMessage}
                  </p>
                )}

              </div>
            </div>

            {/* Current Score */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

              <p className="text-slate-400 text-sm mb-4">
                CURRENT SCORE
              </p>

              <div className="flex flex-wrap justify-between items-center gap-5">

                <div>
                  <h2 className="text-2xl font-bold">
                    {match.batting_team || match.team1}
                  </h2>

                  <p className="text-4xl font-bold text-orange-500 mt-3">
                    {match.total_runs ?? 0}/{match.wickets ?? 0}
                  </p>

                  <p className="text-slate-400 mt-2">
                    Overs: {overs} / {match.overs_per_innings}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-slate-400 text-sm">
                    Bowling
                  </p>

                  <p className="text-xl font-semibold">
                    {match.bowling_team || match.team2}
                  </p>
                </div>

              </div>
            </section>

            {/* Recent Deliveries */}
            <section className="mt-8">

              <h2 className="text-xl font-bold mb-4">
                Recent Deliveries
              </h2>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">

                {balls.length === 0 ? (
                  <p className="text-slate-400">
                    No deliveries available yet.
                  </p>
                ) : (
                  <div className="space-y-3">

                    {[...balls].reverse().slice(0, 12).map((ball, index) => (
                      <div
                        key={ball.seq ?? index}
                        className="flex justify-between border-b border-slate-800 pb-2"
                      >

                        <span className="text-slate-300">
                          {ball.over_number}.{ball.ball_in_over}
                        </span>

                        <span className="font-semibold">
                          {ball.commentary || `${ball.total_runs} runs`}
                        </span>

                        <span className="text-orange-400">
                          {ball.is_wicket
                            ? "WICKET"
                            : `${ball.total_runs} runs`}
                        </span>

                      </div>
                    ))}

                  </div>
                )}

              </div>
            </section>

            {/* Predictions and Leaderboard */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <PredictionPanel match={match} matchId={matchId} />
              <Leaderboard />
            </div>

            {/* Match Chat */}
            <section className="mt-8">
              <ChatPanel
                matchId={matchId}
                socket={socket}
              />
            </section>

          </>
        )}

      </main>
    </div>
  );
}

export default MatchCentre;