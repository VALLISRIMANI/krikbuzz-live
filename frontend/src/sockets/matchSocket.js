import { io } from "socket.io-client";

export const createMatchSocket = () => {
  const token = localStorage.getItem("token");

  return io(import.meta.env.VITE_SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
  });
};