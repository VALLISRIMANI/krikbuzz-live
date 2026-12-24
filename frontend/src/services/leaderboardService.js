import api from "./api";

export const getLeaderboard = async () => {
  const response = await api.get("/leaderboard");
  return response.data.leaderboard || [];
};

export const getMyRank = async () => {
  const response = await api.get("/leaderboard/me");
  return response.data.user;
};