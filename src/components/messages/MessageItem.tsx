import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useMessages } from "../../hooks/useMessages";
import { useSocket } from "../../hooks/useSocket";
import { useToast } from "../common/ToastContext";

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

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const { user } = useAuth();
  const { editMessage, deleteMessage } = useMessages();
  const { emit } = useSocket();
  const toast = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isOwnMessage = user?.id === message.userId;
  const isEdited = message.updatedAt && message.updatedAt !== message.createdAt;

  const handleEdit = async () => {
    if (!editContent.trim()) {
      toast?.error("Message cannot be empty");
      return;
    }

    setIsLoading(true);
    try {
      // Optimistic update
      emit("edit-message", {
        messageId: message.id,
        content: editContent,
      });

      // Backend update
      await editMessage(message.id, editContent);
      setIsEditing(false);
      toast?.success("Message updated");
    } catch (error) {
      toast?.error("Failed to edit message: " + error);
      setEditContent(message.content);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      // Optimistic update
      emit("delete-message", {
        messageId: message.id,
      });

      // Backend delete
      await deleteMessage(message.id);
      setIsDeleting(false);
      toast?.success("Message deleted");
    } catch (error) {
      toast?.error("Failed to delete message: " + error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`flex gap-3 py-2 px-3 rounded-lg transition-colors ${
        isOwnMessage
          ? "bg-blue-100 dark:bg-blue-900/20 ml-auto"
          : "bg-gray-100 dark:bg-gray-800"
      }`}
      style={{ maxWidth: "80%" }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="font-medium text-sm text-gray-900 dark:text-white">
            {message.username}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(message.createdAt).toLocaleTimeString()}
          </span>
          {isEdited && (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              (edited)
            </span>
          )}
        </div>

        {isEditing ? (
          <div className="flex gap-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              disabled={isLoading}
            />
            <div className="flex gap-1">
              <button
                onClick={handleEdit}
                disabled={isLoading}
                className="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {isLoading ? "..." : "Save"}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(message.content);
                }}
                disabled={isLoading}
                className="px-2 py-1 bg-gray-300 text-gray-800 text-xs rounded hover:bg-gray-400 disabled:opacity-50 dark:bg-gray-600 dark:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-800 dark:text-gray-200 break-words">
            {message.content}
          </p>
        )}
      </div>

      {isOwnMessage && !isEditing && (
        <div className="flex gap-1 flex-shrink-0">
          {isDeleting ? (
            <div className="flex gap-1">
              <button
                onClick={handleDelete}
                disabled={isLoading}
                className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 disabled:opacity-50"
              >
                {isLoading ? "..." : "Confirm"}
              </button>
              <button
                onClick={() => setIsDeleting(false)}
                disabled={isLoading}
                className="px-2 py-1 bg-gray-300 text-gray-800 text-xs rounded hover:bg-gray-400 disabled:opacity-50 dark:bg-gray-600 dark:text-white"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Edit
              </button>
              <button
                onClick={() => setIsDeleting(true)}
                className="text-xs text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
