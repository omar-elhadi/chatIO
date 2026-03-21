import React from "react";
import { MessageCircleMore, Bell, Menu, X } from "lucide-react";
import { UserMenu } from "../user/UserMenu";
import { useAuth } from "../../hooks";
import { useRoom } from "../../hooks";

interface HeaderProps {
  unreadCount?: number;
  onLogout?: () => void;
  onSidebarToggle?: () => void;
  sidebarOpen?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  unreadCount = 0,
  onLogout,
  onSidebarToggle,
  sidebarOpen = false,
}) => {
  const { user } = useAuth();
  const { currentRoom } = useRoom();

  return (
    <header className="bg-gray-800 border-b border-gray-700 h-16 flex items-center px-4 md:px-6 gap-4 z-20">
      {/* Mobile: Hamburger Menu */}
      <button
        onClick={onSidebarToggle}
        className="md:hidden p-2 hover:bg-gray-700 rounded-md transition flex-shrink-0"
        aria-label={
          sidebarOpen ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={sidebarOpen}
        title="Toggle sidebar"
      >
        {sidebarOpen ? (
          <X className="text-gray-300" size={20} />
        ) : (
          <Menu className="text-gray-300" size={20} />
        )}
      </button>

      {/* Logo & Room Name */}
      <div className="flex gap-2 items-center min-w-0">
        <MessageCircleMore className="text-blue-400 flex-shrink-0" size={24} />
        <h1 className="text-lg md:text-xl font-bold text-white truncate">
          {currentRoom ? `# ${currentRoom.name}` : "Chat"}
        </h1>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right Section - Notifications & User Menu */}
      <div className="flex items-center gap-4 md:gap-6">
        {/* Notification Bell */}
        <button
          className="relative p-2 hover:bg-gray-700 rounded-md transition flex-shrink-0"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          title="Notifications"
        >
          <Bell size={20} className="text-gray-300" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-medium">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Welcome text - hidden on mobile */}
        <span className="hidden sm:inline text-gray-300 text-sm">
          Welcome, {user?.username}
        </span>

        {/* User Menu */}
        <UserMenu
          username={user?.username || ""}
          onProfile={() => {}}
          onSettings={() => {}}
          onLogout={onLogout || (() => {})}
        />
      </div>
    </header>
  );
};
