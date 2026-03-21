import React from "react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

/**
 * Empty State Component
 * Shows when there are no items to display
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = "",
}) => {
  return (
    <div
      className={`empty-state ${className}`}
      role="status"
      aria-label={title}
    >
      {icon && <div className="empty-state-icon">{icon}</div>}

      <h3 className="text-lg font-semibold text-gray-300 mb-2">{title}</h3>
      <p className="text-sm text-gray-400 mb-6 max-w-sm">{description}</p>

      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

/**
 * Predefined Empty States
 */

export const NoRoomsEmptyState: React.FC<{ onCreateRoom: () => void }> = ({
  onCreateRoom,
}) => (
  <EmptyState
    icon="💬"
    title="No Rooms Yet"
    description="Create your first room to start chatting with others"
    action={{
      label: "Create Room",
      onClick: onCreateRoom,
    }}
  />
);

export const NoMessagesEmptyState: React.FC = () => (
  <EmptyState
    icon="👋"
    title="No Messages Yet"
    description="Say hello! Be the first to send a message in this room"
  />
);

export const NoMembersEmptyState: React.FC = () => (
  <EmptyState
    icon="👤"
    title="You're Alone"
    description="You're the only member in this room. Invite others to join!"
  />
);

export const NoSearchResultsEmptyState: React.FC<{ query: string }> = ({
  query,
}) => (
  <EmptyState
    icon="🔍"
    title="No Results Found"
    description={`No results for "${query}". Try a different search term`}
  />
);

export const ErrorEmptyState: React.FC<{
  title: string;
  description: string;
  onRetry: () => void;
}> = ({ title, description, onRetry }) => (
  <EmptyState
    icon="⚠️"
    title={title}
    description={description}
    action={{
      label: "Try Again",
      onClick: onRetry,
    }}
  />
);
