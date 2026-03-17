import React from 'react';
import { MessageCircleMore, Bell } from 'lucide-react';
import { UserMenu } from '../user/UserMenu';
import { useAuth } from '../../hooks';
import { useRoom } from '../../hooks';

interface HeaderProps {
  unreadCount?: number;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  unreadCount = 0,
  onLogout,
}) => {
  const { user } = useAuth();
  const { currentRoom } = useRoom();

  return (
    <header className="col-span-2 row-span-1 bg-gray-800 border-b border-gray-700 p-4 pr-18 flex justify-between items-center">
      <div className="flex gap-2 items-center">
        <MessageCircleMore className="text-blue-400" size={24} />
        <h1 className="text-xl font-bold text-white">
          {currentRoom ? `# ${currentRoom.name}` : 'Chat'}
        </h1>
      </div>
      <div className="text-gray-300 text-lg text-blue-400 flex flex-row items-center gap-6">
        <div className="flex items-center gap-2">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
              {unreadCount}
            </span>
          )}
        </div>
        <span>Welcome, {user?.username}</span>
        <UserMenu
          username={user?.username || ''}
          onProfile={() => {}}
          onSettings={() => {}}
          onLogout={onLogout || (() => {})}
        />
      </div>
    </header>
  );
};
