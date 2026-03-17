import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface PrivateMessageInputProps {
  onSend: (message: string) => Promise<void>;
  isLoading?: boolean;
  placeholder?: string;
}

export const PrivateMessageInput: React.FC<PrivateMessageInputProps> = ({
  onSend,
  isLoading = false,
  placeholder = 'Type a message...',
}) => {
  const [value, setValue] = useState('');

  const handleSendMessage = async () => {
    if (!value.trim() || isLoading) return;

    try {
      await onSend(value.trim());
      setValue('');
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex gap-2 p-4 border-t border-gray-700 bg-gray-800">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyPress={handleKeyPress}
        disabled={isLoading}
        placeholder={placeholder}
        className="flex-1 px-3 py-2 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
      />
      <button
        onClick={handleSendMessage}
        disabled={isLoading || !value.trim()}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg transition flex items-center gap-2"
      >
        <Send size={18} />
      </button>
    </div>
  );
};
