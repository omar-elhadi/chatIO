import React from 'react';
import { Badge } from '../ui/Badge';

interface RoomItemProps {
  roomId: string;
  name: string;
  unreadCount?: number;
  isActive?: boolean;
  onSelect: (roomId: string) => void;
}

export const RoomItem: React.FC<RoomItemProps> = ({
  roomId,
  name,
  unreadCount = 0,
  isActive = false,
  onSelect,
}) => {
  return (
    <div
      onClick={() => onSelect(roomId)}
      className={`p-3 rounded-md cursor-pointer transition ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="font-medium">#{name}</div>
        </div>
        {unreadCount > 0 && (
          <Badge variant="unread">{unreadCount}</Badge>
        )}
      </div>
    </div>
  );
};
