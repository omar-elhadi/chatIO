import React from 'react';
import { RoomItem } from './RoomItem';
import { useRoom } from '../../hooks';

interface Room {
  id: string;
  name: string;
  description?: string;
  memberCount?: number;
  unreadCount?: number;
}

interface RoomListProps {
  rooms: Room[];
  activeRoomId: string;
}

export const RoomList: React.FC<RoomListProps> = ({
  rooms,
  activeRoomId,
}) => {
  const { selectRoom } = useRoom();

  const handleSelectRoom = async (roomId: string) => {
    await selectRoom(roomId);
  };

  return (
    <div className="space-y-2">
      {rooms.length === 0 ? (
        <p className="text-gray-400 text-sm p-2">No rooms available</p>
      ) : (
        rooms.map((room) => (
          <RoomItem
            key={room.id}
            roomId={room.id}
            name={room.name}
            isActive={room.id === activeRoomId}
            onSelect={handleSelectRoom}
          />
        ))
      )}
    </div>
  );
};
