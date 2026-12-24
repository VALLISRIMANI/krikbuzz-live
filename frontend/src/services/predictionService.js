import api from "./api";

export const submitPrediction = async (matchId, predictedWinner) => {
  const response = await api.post(`/predictions/${matchId}`, {
    predictedWinner,
  });

  return response.data;
};

export const getMyPrediction = async (matchId) => {
  const response = await api.get(`/predictions/${matchId}/me`);
  return response.data.prediction;
};