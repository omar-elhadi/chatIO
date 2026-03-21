import React from "react";
import { Plus, LogIn } from "lucide-react";
import { RoomList } from "../rooms/RoomList";
import { RoomMemberList } from "../rooms/RoomMemberList";
import { useRoom } from "../../hooks";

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
    <div className="flex flex-col h-full gap-4 p-4 overflow-y-auto overscroll-contain">
      {/* Rooms Section */}
      <div className="flex-shrink-0">
        <div className="flex justify-between items-center mb-3 gap-2">
          <h2 className="text-white font-bold text-lg truncate">Rooms</h2>
          <div className="flex gap-1 flex-shrink-0">
            <button
              onClick={onCreateRoom}
              className="p-2 hover:bg-gray-700 rounded-md transition"
              title="Create Room"
              aria-label="Create new room"
            >
              <Plus size={18} className="text-blue-400" />
            </button>
            <button
              onClick={onJoinRoom}
              className="p-2 hover:bg-gray-700 rounded-md transition"
              title="Join Room"
              aria-label="Join existing room"
            >
              <LogIn size={18} className="text-green-400" />
            </button>
          </div>
        </div>
        <RoomList rooms={rooms} activeRoomId={currentRoom?.id || ""} />
      </div>

      {/* Members Section */}
      <div className="flex-1 flex flex-col border-t border-gray-700 pt-4 min-h-0">
        <h3 className="text-white font-bold text-lg mb-3 flex-shrink-0">
          Members
        </h3>
        <div className="flex-1 overflow-y-auto">
          <RoomMemberList members={members} />
        </div>
      </div>
    </div>
  );
};
