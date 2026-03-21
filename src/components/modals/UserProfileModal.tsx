/**
 * UserProfileModal Component
 * Modal for viewing user profile
 */

import React, { useState, useEffect } from "react";
import { useUser } from "../../hooks";
import { Modal, LoadingSpinner } from "../index";
import type { UserProfileModalProps, User } from "../../types/pages";

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  userId,
  onClose,
}) => {
  const { getProfile } = useUser();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && userId) {
      loadUserProfile();
    }
  }, [isOpen, userId]);

  const loadUserProfile = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const userData = await getProfile(userId);
      setUser(userData as User | null);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to load user";
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = () => {
    // TODO: Implement direct messaging
    // This would navigate to private messages with this user
    console.log("Open private messages with user:", userId);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Profile" size="sm">
      {isLoading ? (
        <div className="modal-loading">
          <LoadingSpinner />
          <p>Loading profile...</p>
        </div>
      ) : error ? (
        <div className="modal-error">
          <p className="error-message">{error}</p>
          <button className="btn btn--secondary" onClick={loadUserProfile}>
            Retry
          </button>
        </div>
      ) : user ? (
        <div className="user-profile-modal">
          {/* Avatar */}
          <div className="profile-avatar-large">
            {user.avatar ? (
              <img src={user.avatar} alt={user.username} />
            ) : (
              <div className="avatar-placeholder-large">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* User Info */}
          <div className="profile-info">
            <h2 className="profile-name">{user.username}</h2>

            {user.status && (
              <p className="profile-status">
                <span className={`status-badge status-${user.status}`}>
                  {user.status}
                </span>
              </p>
            )}

            {user.bio && <p className="profile-bio">{user.bio}</p>}

            {user.email && <p className="profile-email">{user.email}</p>}

            {user.createdAt && (
              <p className="profile-joined">
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleSendMessage}
            >
              Send Message
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
};
