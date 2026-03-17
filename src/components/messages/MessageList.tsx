import React, { useEffect, useRef } from 'react';
import { MessageItem } from './MessageItem';
import { useSocket } from '../../hooks';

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

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  roomId,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { socket, on, off } = useSocket();

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Set up socket event listeners for real-time updates
  useEffect(() => {
    if (!socket) return;

    on('message:new', (message: Message) => {
      if (message.roomId === roomId) {
        // Messages are handled by the hook's socket listeners
      }
    });

    on('message:updated', (message: Message) => {
      if (message.roomId === roomId) {
        // Updates are handled by the hook
      }
    });

    on('message:deleted', ({ messageId: _messageId }: { messageId: string }) => {
      // Deletions are handled by the hook
    });

    return () => {
      off('message:new', () => {});
      off('message:updated', () => {});
      off('message:deleted', () => {});
    };
  }, [socket, roomId, on, off]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-400">No messages yet. Start a conversation!</p>
        </div>
      ) : (
        messages.map((msg) => (
          <MessageItem
            key={msg.id}
            message={msg}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};
