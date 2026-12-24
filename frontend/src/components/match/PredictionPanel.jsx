import { useEffect, useState } from "react";
import {
  submitPrediction,
  getMyPrediction,
} from "../../services/predictionService";

function PredictionPanel({ match, matchId }) {
  const [selectedTeam, setSelectedTeam] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [predictionLoading, setPredictionLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadPrediction = async () => {
      try {
        const data = await getMyPrediction(matchId);

        if (active) {
          setPrediction(data);
          setSelectedTeam(data.predicted_winner);
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          setMessage(
            err.response?.data?.message || "Unable to load prediction."
          );
        }
      } finally {
        if (active) setPredictionLoading(false);
      }
    };

    loadPrediction();

    return () => {
      active = false;
    };
  }, [matchId]);

  const handleSubmit = async () => {
    if (!selectedTeam) {
      setMessage("Please select a team.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const result = await submitPrediction(matchId, selectedTeam);
      setPrediction(result.prediction);
      setMessage("Prediction submitted successfully.");
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to submit prediction."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-2">
        Match Prediction
      </h2>

      <p className="text-slate-400 text-sm mb-5">
        Predict which team will win.
      </p>

      {predictionLoading ? (
        <p className="text-slate-400">Checking your prediction...</p>
      ) : prediction ? (
        <div className="bg-slate-800 rounded-lg p-4">
          <p className="text-slate-400 text-sm">
            Your prediction
          </p>

          <p className="text-xl font-bold text-orange-400 mt-2">
            {prediction.predicted_winner}
          </p>

          <p className="text-slate-400 text-sm mt-2">
            Points: {prediction.points ?? 0}
          </p>
        </div>
      ) : match.status !== "scheduled" ? (
        <p className="text-slate-400">
          Predictions are closed for this match.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {[match.team1, match.team2].map((team) => (
              <label
                key={team}
                className={`block p-4 rounded-lg border cursor-pointer ${
                  selectedTeam === team
                    ? "border-orange-500 bg-orange-950"
                    : "border-slate-700 bg-slate-800"
                }`}
              >
                <input
                  type="radio"
                  name="predictedWinner"
                  value={team}
                  checked={selectedTeam === team}
                  onChange={() => setSelectedTeam(team)}
                  className="mr-3 accent-orange-500"
                />

                {team}
              </label>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg p-3 font-semibold"
          >
            {loading ? "Submitting..." : "Submit Prediction"}
          </button>
        </>
      )}

      {message && (
        <p className="text-sm text-orange-400 mt-4">
          {message}
        </p>
      )}
    </div>
  );
}

export default PredictionPanel;