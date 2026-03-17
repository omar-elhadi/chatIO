import React from 'react';
import { UserAvatar } from './UserAvatar';

interface UserProfileProps {
  username: string;
  joinedAt?: Date;
  onClose?: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({
  username,
  joinedAt,
  onClose,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <UserAvatar username={username} size="large" bgColor="bg-blue-500" />
        <div>
          <h3 className="text-lg font-bold text-white">{username}</h3>
          {joinedAt && (
            <p className="text-sm text-gray-400">
              Joined {new Date(joinedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      <div className="text-sm text-gray-300 space-y-2">
        <p>Status: <span className="text-green-400">Online</span></p>
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition self-start"
        >
          Close
        </button>
      )}
    </div>
  );
};
