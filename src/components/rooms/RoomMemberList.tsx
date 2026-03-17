import React from 'react';
import { User, UserPlus } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface RoomUser {
  id: string;
  username: string;
  isOnline?: boolean;
}

interface RoomMemberListProps {
  members: RoomUser[];
  onInviteMember?: () => void;
}

export const RoomMemberList: React.FC<RoomMemberListProps> = ({
  members,
  onInviteMember,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-medium">Members ({members.length})</h3>
        {onInviteMember && (
          <button
            onClick={onInviteMember}
            className="p-1 hover:bg-gray-700 rounded transition"
          >
            <UserPlus size={16} className="text-gray-400" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        {members.length === 0 ? (
          <p className="text-gray-400 text-sm">No members</p>
        ) : (
          members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-2 rounded hover:bg-gray-700 transition"
            >
              <div className="flex items-center gap-2">
                <User size={16} className="text-gray-400" />
                <span className="text-gray-300 text-sm">{member.username}</span>
              </div>
              {member.isOnline && (
                <Badge variant="online">Online</Badge>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
