import React, { useRef, useEffect } from 'react';
import { useSocket } from '../../hooks';

interface PrivateMessage {
  id: number;
  content: string;
  fromId: number;
  toId: number;
  from: {
    id: number;
    username: string;
    email: string;
    avatar: string | null;
  };
  to: {
    id: number;
    username: string;
    email: string;
    avatar: string | null;
  };
  createdAt: string;
  attachmentUrl?: string | null;
}

interface PrivateMessageListProps {
  messages: PrivateMessage[];
  currentUserId: number;
}

export const PrivateMessageList: React.FC<PrivateMessageListProps> = ({
  messages,
  currentUserId,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const reversedMessages = [...messages].reverse();

  return (
    <div className="flex flex-col gap-2 p-4">
      {reversedMessages.length === 0 && (
        <div className="text-center text-gray-400 py-8">
          No messages yet. Start the conversation!
        </div>
      )}

      {reversedMessages.map((message) => {
        const isOwnMessage = message.fromId === currentUserId;
        const sender = isOwnMessage ? message.from : message.from;

        return (
          <div
            key={message.id}
            className={`flex gap-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-lg ${
                isOwnMessage
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-100'
              }`}
            >
              {message.attachmentUrl && (
                <div className="mb-2">
                  <img
                    src={message.attachmentUrl}
                    alt="attachment"
                    className="max-w-xs rounded"
                  />
                </div>
              )}
              <p className="break-words">{message.content}</p>
              <p
                className={`text-xs mt-1 ${
                  isOwnMessage ? 'text-blue-100' : 'text-gray-400'
                }`}
              >
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        );
      })}

      <div ref={messagesEndRef} />
    </div>
  );
};
