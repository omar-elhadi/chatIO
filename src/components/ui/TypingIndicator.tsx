import React from "react";
import "../../styles/typing-indicator.css";

interface User {
  id: string;
  username: string;
  email?: string;
  avatar?: string;
  status?: "online" | "offline" | "away";
}

interface TypingIndicatorProps {
  typingUsers: User[];
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  typingUsers,
}) => {
  if (typingUsers.length === 0) return null;

  const formatTypingUsers = () => {
    if (typingUsers.length === 1) {
      return `${typingUsers[0].username} is typing`;
    } else if (typingUsers.length === 2) {
      return `${typingUsers[0].username} and ${typingUsers[1].username} are typing`;
    } else {
      return `${typingUsers.length} people are typing`;
    }
  };

  return (
    <div className="typing-indicator-container">
      <div className="typing-indicator">
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
      </div>
      <p className="typing-text">{formatTypingUsers()}...</p>
    </div>
  );
};
