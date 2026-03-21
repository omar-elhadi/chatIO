import React, { useEffect, useRef } from "react";
import { MessageItem } from "./MessageItem";

interface Message {
  id: string;
  content: string;
  userId: string;
  username: string;
  roomId: string;
  createdAt: string;
  updatedAt?: string;
}

interface MessageListProps {
  messages: Message[];
  roomId: string;
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-400">
            No messages yet. Start a conversation!
          </p>
        </div>
      ) : (
        messages.map((msg) => <MessageItem key={msg.id} message={msg} />)
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};
