import api from "./api";

export const getAICommentary = async (matchId) => {
  const response = await api.get(`/ai/${matchId}/commentary`);
  return response.data;
};

export const askMatchQuestion = async (matchId, question) => {
  const response = await api.post(`/ai/${matchId}/ask`, {
    question,
  });

  return response.data;
};