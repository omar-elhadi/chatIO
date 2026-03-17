import React from 'react';
import { MessageCircleMore } from 'lucide-react';

interface RoomHeaderProps {
  roomName: string;
  memberCount?: number;
  description?: string;
  onSettings?: () => void;
}

export const RoomHeader: React.FC<RoomHeaderProps> = ({
  roomName,
  memberCount,
  description,
  onSettings,
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <MessageCircleMore size={24} className="text-blue-400" />
        <div>
          <h1 className="text-xl font-bold text-white">#{roomName}</h1>
          {description && (
            <p className="text-xs text-gray-400">{description}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        {memberCount !== undefined && (
          <span className="text-gray-400 text-sm">{memberCount} members</span>
        )}
        {onSettings && (
          <button
            onClick={onSettings}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-md text-sm transition"
          >
            Settings
          </button>
        )}
      </div>
    </div>
  );
};
