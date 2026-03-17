import React, { useState } from 'react';
import { User, Trash2, Edit2 } from 'lucide-react';
import { useAuth, useMessages } from '../../hooks';

interface Message {
  id: string;
  content: string;
  userId: string;
  username: string;
  roomId: string;
  createdAt: string;
  updatedAt?: string;
}

interface MessageItemProps {
  message: Message;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
}) => {
  const { user } = useAuth();
  const { deleteMessage, editMessage } = useMessages();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isCurrentUser = user?.id === message.userId;

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEdit = async () => {
    if (editContent.trim() && editContent !== message.content) {
      await editMessage(message.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this message?')) {
      await deleteMessage(message.id);
    }
  };

  const getBgColor = () => {
    if (isCurrentUser) return 'bg-blue-600';
    return 'bg-gray-600';
  };

  const getTextColor = () => {
    if (isCurrentUser) return 'text-blue-400';
    return 'text-green-400';
  };

  const getAvatarColor = () => {
    if (isCurrentUser) return 'bg-blue-500';
    return 'bg-gray-600';
  };

  return (
    <div
      className={`flex flex-col ${
        isCurrentUser ? 'items-end' : 'items-start'
      } py-4 group`}
    >
      <div
        className={`flex items-center ${
          isCurrentUser ? 'flex-row-reverse' : ''
        } gap-2`}
      >
        <div className={`h-8 w-8 rounded-full flex justify-center items-center ${getAvatarColor()}`}>
          <User className="w-4 h-4" />
        </div>
        <span className={`font-medium text-sm ${getTextColor()}`}>
          {message.username}
        </span>
        <span className="text-gray-500 text-xs">
          {formatTime(message.createdAt)}
        </span>
      </div>
      <div
        className={`text-gray-200 mt-2 mx-2 max-w-fit leading-7 px-3 py-1 rounded-lg ${getBgColor()}`}
      >
        {isEditing ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="bg-gray-700 text-white px-2 py-1 rounded text-sm"
              autoFocus
            />
            <button
              onClick={handleEdit}
              className="text-green-400 hover:text-green-300 text-xs"
            >
              Save
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditContent(message.content);
              }}
              className="text-gray-400 hover:text-gray-300 text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <p>{message.content}</p>
        )}
      </div>
      {isCurrentUser && !isEditing && (
        <div className="mt-1 flex gap-2 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={() => setIsEditing(true)}
            className="text-gray-400 hover:text-blue-400 transition text-xs flex items-center gap-1"
          >
            <Edit2 size={12} />
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-400 transition text-xs flex items-center gap-1"
          >
            <Trash2 size={12} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
};
