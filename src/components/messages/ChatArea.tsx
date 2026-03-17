import React, { useEffect } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useMessages, useSocket } from '../../hooks';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface ChatAreaProps {
  currentRoomId: string;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  currentRoomId,
}) => {
  const { messages, sendMessage, fetchMessages, isLoading, error } = useMessages();
  const { socket, emit } = useSocket();

  // Fetch messages when room changes
  useEffect(() => {
    if (currentRoomId) {
      fetchMessages(currentRoomId);
    }
  }, [currentRoomId, fetchMessages]);

  // Handle new messages from socket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: any) => {
      if (message.roomId === currentRoomId) {
        // Message will be added via the hook's addMessage method
      }
    };

    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
    };
  }, [socket, currentRoomId]);

  const handleSendMessage = async (content: string) => {
    try {
      await sendMessage(currentRoomId, content, (event, data) => {
        // Socket emission if needed
        emit(event, data);
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner message="Loading messages..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <MessageList
        messages={messages}
        roomId={currentRoomId}
      />
      <div className="border-t border-gray-700 bg-gray-800 p-4">
        {error && (
          <div className="text-red-400 text-sm mb-2">{error}</div>
        )}
        <MessageInput onSend={handleSendMessage} />
      </div>
    </div>
  );
};
