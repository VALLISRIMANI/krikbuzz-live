import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getChatMessages,
  deleteChatMessage,
} from "../../services/chatService";

function ChatPanel({ matchId, socket }) {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadMessages = async () => {
      try {
        const data = await getChatMessages(matchId);

        if (active) setMessages(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load chat."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMessages();

    return () => {
      active = false;
    };
  }, [matchId]);

  useEffect(() => {
    if (!socket) return;

    const joinChat = () => {
      socket.emit("join_chat", { matchId }, (result) => {
        if (!result?.success) {
          setError(result?.message || "Unable to join chat.");
        }
      });
    };

    const handleNewMessage = (newMessage) => {
      setMessages((previous) => {
        const exists = previous.some(
          (item) => String(item.id) === String(newMessage.id)
        );

        if (exists) return previous;

        return [...previous, newMessage];
      });
    };

    const handleDeletedMessage = ({ messageId }) => {
      setMessages((previous) =>
        previous.filter(
          (item) => String(item.id) !== String(messageId)
        )
      );
    };

    if (socket.connected) joinChat();

    socket.on("connect", joinChat);
    socket.on("new_chat_message", handleNewMessage);
    socket.on("chat_message_deleted", handleDeletedMessage);

    return () => {
      socket.emit("leave_chat");
      socket.off("connect", joinChat);
      socket.off("new_chat_message", handleNewMessage);
      socket.off("chat_message_deleted", handleDeletedMessage);
    };
  }, [socket, matchId]);

  const sendMessage = () => {
    const trimmed = message.trim();

    if (!trimmed || !socket || sending) return;

    if (trimmed.length > 500) {
      setError("Message cannot exceed 500 characters.");
      return;
    }

    setSending(true);
    setError("");

    socket.emit(
      "send_message",
      { message: trimmed },
      (result) => {
        setSending(false);

        if (!result?.success) {
          setError(result?.message || "Unable to send message.");
          return;
        }

        setMessage("");
      }
    );
  };

  const handleDelete = async (messageId) => {
    try {
      await deleteChatMessage(messageId);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete message."
      );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold">Fan Chat</h2>
        <span className="text-xs text-slate-400">
          {messages.length} messages
        </span>
      </div>

      {error && (
        <p className="bg-red-950 text-red-300 p-3 rounded-lg mb-4 text-sm">
          {error}
        </p>
      )}

      <div className="h-80 overflow-y-auto bg-slate-950 rounded-lg p-4 space-y-4">
        {loading ? (
          <p className="text-slate-400">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-slate-400">
            No messages yet. Start the conversation.
          </p>
        ) : (
          messages.map((item) => (
            <div
              key={item.id}
              className="border-b border-slate-800 pb-3"
            >
              <div className="flex justify-between gap-3">
                <p className="text-orange-400 font-semibold">
                  {item.senderName || item.sender_name}
                </p>

                <span className="text-xs text-slate-500">
                  {new Date(
                    item.createdAt || item.created_at
                  ).toLocaleTimeString()}
                </span>
              </div>

              <div className="flex justify-between items-start gap-3 mt-2">
                <p className="text-slate-200 wrap-break-word">
                  {item.message}
                </p>

                {user?.role === "admin" && (
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-400 text-xs hover:text-red-300"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex gap-3">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
          maxLength={500}
          placeholder="Write a message..."
          className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 outline-none"
        />

        <button
          onClick={sendMessage}
          disabled={sending || !message.trim()}
          className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 px-5 rounded-lg font-semibold"
        >
          Send
        </button>
      </div>

      <p className="text-xs text-slate-500 mt-2">
        Maximum 500 characters. Chat spam protection applies.
      </p>
    </div>
  );
}

export default ChatPanel;