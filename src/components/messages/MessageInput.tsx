import React, { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useSocket } from "../../hooks";

interface MessageInputProps {
  onSend: (message: string) => Promise<void>;
  disabled?: boolean;
  roomId?: string;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  disabled = false,
  roomId,
}) => {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { emit, isConnected } = useSocket();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle typing indicator events
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);

    // Emit typing event if connected and roomId exists
    if (isConnected && roomId && e.target.value.trim()) {
      emit("typing", { roomId });

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set new timeout to stop typing after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        emit("typing:stop", { roomId });
      }, 3000);
    }
  };

  // Clean up typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      // Stop typing when unmounting
      if (isConnected && roomId) {
        emit("typing:stop", { roomId });
      }
    };
  }, [isConnected, roomId, emit]);

  const handleSendMessage = async () => {
    if (!value.trim() || isLoading) return;

    // Clear typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (isConnected && roomId) {
      emit("typing:stop", { roomId });
    }

    setIsLoading(true);
    try {
      await onSend(value.trim());
      setValue("");
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !disabled && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress}
        disabled={disabled || isLoading || !isConnected}
        className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        placeholder={
          isConnected ? "Type your message..." : "Waiting for connection..."
        }
        autoFocus
      />
      <button
        onClick={handleSendMessage}
        disabled={disabled || isLoading || !value.trim() || !isConnected}
        className="ml-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-md transition duration-200"
      >
        <Send size={20} />
      </button>
    </div>
  );
};
