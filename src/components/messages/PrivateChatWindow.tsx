import React, { useEffect, useState } from "react";
import { PrivateMessageList } from "./PrivateMessageList";
import { PrivateMessageInput } from "./PrivateMessageInput";
import { usePrivateMessages, useSocket, useAuth } from "../../hooks";
import { LoadingSpinner } from "../ui/LoadingSpinner";

interface PrivateChatWindowProps {
  recipientId: number;
  recipientUsername: string;
  recipientAvatar?: string | null;
}

export const PrivateChatWindow: React.FC<PrivateChatWindowProps> = ({
  recipientId,
  recipientUsername,
  recipientAvatar,
}) => {
  const {
    messages,
    sendPrivateMessage,
    fetchPrivateChat,
    isLoading,
    error,
    addMessage,
  } = usePrivateMessages();
  const { socket, emit } = useSocket();
  const { user } = useAuth();
  const [isSending, setIsSending] = useState(false);

  // Fetch messages when recipient changes
  useEffect(() => {
    if (recipientId) {
      fetchPrivateChat(recipientId);
    }
  }, [recipientId, fetchPrivateChat]);

  // Handle new private messages from socket
  useEffect(() => {
    if (!socket) return;

    const handleNewPrivateMessage = (message: any) => {
      if (
        message.data &&
        (message.data.fromId === recipientId ||
          message.data.toId === recipientId)
      ) {
        addMessage(message.data);
      }
    };

    socket.on("new-private-message", handleNewPrivateMessage);

    return () => {
      socket.off("new-private-message", handleNewPrivateMessage);
    };
  }, [socket, recipientId, addMessage]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    try {
      setIsSending(true);
      await sendPrivateMessage(recipientId, content);

      // Emit socket event for real-time delivery
      if (socket) {
        emit("private-message", { recipientId, content });
      }
    } catch (err) {
      console.error("Failed to send private message:", err);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner message="Loading chat..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Header with recipient info */}
      <div className="p-4 border-b border-gray-700 flex items-center gap-3 bg-gray-800">
        {recipientAvatar && (
          <img
            src={recipientAvatar}
            alt={recipientUsername}
            className="w-10 h-10 rounded-full"
          />
        )}
        <div>
          <h2 className="font-semibold text-gray-100">{recipientUsername}</h2>
          <p className="text-sm text-gray-400">Direct Message</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {user && (
          <PrivateMessageList
            messages={messages}
            currentUserId={Number(user.id)}
          />
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="px-4 py-2 bg-red-900 border-t border-red-700 text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Message input */}
      <PrivateMessageInput
        onSend={handleSendMessage}
        isLoading={isSending}
        placeholder="Type your message..."
      />
    </div>
  );
};
