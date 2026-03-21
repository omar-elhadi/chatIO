import React from "react";
import { MessageCircleMore, Bell } from "lucide-react";
import { UserMenu } from "../user/UserMenu";
import { useAuth } from "../../hooks";
import { useRoom } from "../../hooks";

interface HeaderProps {
  unreadCount?: number;
  onLogout?: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
}

/**
 * Header Component
 * Displays app branding, notifications, and user menu
 * Using modern dark-blue design system
 */
export const Header: React.FC<HeaderProps> = ({
  unreadCount = 0,
  onLogout,
  onSettingsClick,
  onProfileClick,
}) => {
  const { user } = useAuth();
  const { currentRoom } = useRoom();

  return (
    <div className="app-header-container">
      {/* Logo & App Name */}
      <div className="app-header-logo">
        <MessageCircleMore className="app-header-logo-icon" size={24} />
        <span className="app-header-logo-text">
          {currentRoom ? `# ${currentRoom.name}` : "Chat"}
        </span>
      </div>

      {/* Spacer */}
      <div className="app-header-spacer" />

      {/* Right Section - Notifications & User Menu */}
      <div className="app-header-right">
        {/* Notification Bell */}
        <button
          className="icon-button"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          title="Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="icon-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Welcome text - hidden on mobile */}
        <span className="app-header-welcome">Welcome, {user?.username}</span>

        {/* User Menu */}
        <UserMenu
          username={user?.username || ""}
          onProfile={onProfileClick || (() => {})}
          onSettings={onSettingsClick || (() => {})}
          onLogout={onLogout || (() => {})}
        />
      </div>
    </div>
  );
};
