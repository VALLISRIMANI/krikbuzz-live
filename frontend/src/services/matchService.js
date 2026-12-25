import api from "./api";

export const getMatches = async () => {
  const response = await api.get("/matches");
  return response.data.matches || [];
};

export const createMatch = async (matchData) => {
  const response = await api.post("/matches", matchData);
  return response.data;
};

export const getMatchDetails = async (matchId) => {
  const response = await api.get(`/matches/${matchId}`);
  return response.data.match;
};

export const getMatchBalls = async (matchId) => {
  const response = await api.get(`/matches/${matchId}/balls`);
  return response.data.balls || [];
};

export const startMatchSimulation = async (matchId) => {
  const response = await api.post(`/matches/${matchId}/start`);
  return response.data;
};

export const stopMatchSimulation = async (matchId) => {
  const response = await api.post(`/matches/${matchId}/stop`);
  return response.data;
};
