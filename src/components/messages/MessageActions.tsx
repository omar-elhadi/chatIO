import React from 'react';

interface MessageActionsProps {
  messageId: string;
  onEdit: (messageId: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, reaction: string) => void;
}

export const MessageActions: React.FC<MessageActionsProps> = ({
  messageId,
  onEdit,
  onDelete,
  onReact,
}) => {
  const reactions = ['👍', '❤️', '😂', '😮', '😢'];

  return (
    <div className="flex items-center gap-1 text-xs">
      <button
        onClick={() => onEdit(messageId)}
        className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded transition"
      >
        Edit
      </button>
      <button
        onClick={() => onDelete(messageId)}
        className="px-2 py-1 bg-red-700 hover:bg-red-600 text-red-100 rounded transition"
      >
        Delete
      </button>
      <div className="flex gap-0.5 ml-2">
        {reactions.map((reaction) => (
          <button
            key={reaction}
            onClick={() => onReact(messageId, reaction)}
            className="text-lg hover:scale-125 transition"
            title={`React with ${reaction}`}
          >
            {reaction}
          </button>
        ))}
      </div>
    </div>
  );
};
