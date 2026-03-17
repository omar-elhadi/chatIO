import React from 'react';
import { UserAvatar } from './UserAvatar';

interface UserMenuProps {
  username: string;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({
  username,
  onProfile,
  onSettings,
  onLogout,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:opacity-80 transition"
      >
        <UserAvatar username={username} size="small" bgColor="bg-blue-400" />
        <span className="text-sm text-gray-300">{username}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-lg shadow-xl z-40">
          <button
            onClick={() => {
              onProfile();
              setIsOpen(false);
            }}
            className="block w-full text-left px-4 py-2 text-gray-300 hover:bg-gray-600 transition"
          >
            Profile
          </button>
          <button
            onClick={() => {
              onSettings();
              setIsOpen(false);
            }}
            className="block w-full text-left px-4 py-2 text-gray-300 hover:bg-gray-600 transition border-t border-gray-600"
          >
            Settings
          </button>
          <button
            onClick={() => {
              onLogout();
              setIsOpen(false);
            }}
            className="block w-full text-left px-4 py-2 text-red-400 hover:bg-gray-600 transition border-t border-gray-600"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};
