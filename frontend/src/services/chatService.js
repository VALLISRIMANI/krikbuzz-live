import api from "./api";

export const getChatMessages = async (matchId) => {
  const response = await api.get(`/chat/${matchId}/messages?limit=50`);
  return response.data.messages || [];
};

export const deleteChatMessage = async (messageId) => {
  const response = await api.delete(`/chat/messages/${messageId}`);
  return response.data;
};