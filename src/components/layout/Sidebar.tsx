import React from 'react';
import { Plus, LogIn } from 'lucide-react';
import { RoomList } from '../rooms/RoomList';
import { RoomMemberList } from '../rooms/RoomMemberList';
import { useRoom } from '../../hooks';

interface SidebarProps {
  onCreateRoom?: () => void;
  onJoinRoom?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onCreateRoom,
  onJoinRoom,
}) => {
  const { rooms, currentRoom, members } = useRoom();

  return (
    <aside className="row-span-2 bg-gray-800 border-r border-gray-700 p-4 flex flex-col gap-6 overflow-y-auto">
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-white font-bold text-lg">Rooms</h2>
          <div className="flex gap-2">
            <button
              onClick={onCreateRoom}
              className="p-1 hover:bg-gray-700 rounded-md transition"
              title="Create Room"
            >
              <Plus size={18} className="text-blue-400" />
            </button>
            <button
              onClick={onJoinRoom}
              className="p-1 hover:bg-gray-700 rounded-md transition"
              title="Join Room"
            >
              <LogIn size={18} className="text-green-400" />
            </button>
          </div>
        </div>
        <RoomList
          rooms={rooms}
          activeRoomId={currentRoom?.id || ''}
        />
      </div>

      <div className="border-t border-gray-700 pt-4">
        <h3 className="text-white font-bold text-lg mb-3">Members</h3>
        <RoomMemberList
          members={members}
        />
      </div>
    </aside>
  );
};
