/**
 * ProfilePage Component
 * User profile view and edit functionality
 */

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import { LoadingSpinner } from "../components";
import type { User } from "../types/pages";
import "./Pages.css";

interface ProfileState {
  user: User | null;
  isLoading: boolean;
  isEditing: boolean;
  isSaving: boolean;
  error: string | null;
  success: boolean;
}

interface EditForm {
  username: string;
  bio: string;
  avatar: string;
}

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isLoading: authLoading } = useAuth();
  const toast = useToast();

  const [state, setState] = useState<ProfileState>({
    user: user || null,
    isLoading: authLoading,
    isEditing: false,
    isSaving: false,
    error: null,
    success: false,
  });

  const [editForm, setEditForm] = useState<EditForm>({
    username: user?.username || "",
    bio: user?.bio || "",
    avatar: user?.avatar || "",
  });

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      user: user,
      isLoading: false,
    }));

    if (user) {
      setEditForm({
        username: user.username,
        bio: user.bio || "",
        avatar: user.avatar || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="page page--profile">
        <div className="profile-container">
          <div className="profile-card">
            <p>You need to be logged in to view your profile.</p>
            <button className="btn" onClick={() => navigate("/login")}>
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleEditClick = () => {
    setState((prev) => ({ ...prev, isEditing: true, error: null }));
  };

  const handleCancelEdit = () => {
    setState((prev) => ({ ...prev, isEditing: false, error: null }));
    setEditForm({
      username: user.username,
      bio: user.bio || "",
      avatar: user.avatar || "",
    });
  };

  const handleSaveProfile = async () => {
    try {
      setState((prev) => ({ ...prev, isSaving: true, error: null }));

      // Simulate API call to update profile
      // In real app, this would call useUser.updateProfile() hook
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update user object
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user!,
          username: editForm.username,
          bio: editForm.bio,
          avatar: editForm.avatar,
        },
        isEditing: false,
        success: true,
      }));

      toast.success("Profile updated successfully!");

      // Clear success state after 3 seconds
      setTimeout(() => {
        setState((prev) => ({ ...prev, success: false }));
      }, 3000);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to update profile";
      setState((prev) => ({ ...prev, error: errorMsg }));
      toast.error(`Failed to update profile: ${errorMsg}`);
    } finally {
      setState((prev) => ({ ...prev, isSaving: false }));
    }
  };

  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to logout?");
    if (confirmed) {
      logout();
      toast.success("Logged out successfully");
      navigate("/login");
    }
  };

  return (
    <div className="page page--profile">
      <div className="profile-container">
        <div className="profile-card">
          {state.isLoading ? (
            <div className="profile-loading">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="profile-header">
                <h1>My Profile</h1>
                <button
                  className={`btn ${state.isEditing ? "btn--secondary" : "btn--primary"}`}
                  onClick={state.isEditing ? handleCancelEdit : handleEditClick}
                  disabled={state.isSaving}
                >
                  {state.isEditing ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {/* Error Message */}
              {state.error && (
                <div className="profile-error" role="alert">
                  <p>{state.error}</p>
                </div>
              )}

              {/* Success Message */}
              {state.success && (
                <div className="profile-success" role="status">
                  <p>✓ Profile updated successfully!</p>
                </div>
              )}

              {/* Profile Content */}
              <div className="profile-content">
                {/* Avatar Section */}
                <div className="profile-avatar-section">
                  <div className="profile-avatar">
                    {editForm.avatar ? (
                      <img src={editForm.avatar} alt={user.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {state.isEditing && (
                    <div className="avatar-upload">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              setEditForm((prev) => ({
                                ...prev,
                                avatar: event.target?.result as string,
                              }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        disabled={state.isSaving}
                      />
                      <p className="upload-hint">Click to upload avatar</p>
                    </div>
                  )}
                </div>

                {/* User Info */}
                <div className="profile-info">
                  {/* Username */}
                  <div className="form__field">
                    <label>Username</label>
                    {state.isEditing ? (
                      <input
                        type="text"
                        value={editForm.username}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            username: e.target.value,
                          }))
                        }
                        disabled={state.isSaving}
                        className="form__input"
                      />
                    ) : (
                      <p className="profile-value">{user.username}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="form__field">
                    <label>Email</label>
                    <p className="profile-value">{user.email}</p>
                    <p className="profile-hint">Email cannot be changed</p>
                  </div>

                  {/* Bio */}
                  <div className="form__field">
                    <label>Bio</label>
                    {state.isEditing ? (
                      <textarea
                        value={editForm.bio}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            bio: e.target.value,
                          }))
                        }
                        disabled={state.isSaving}
                        className="form__textarea"
                        placeholder="Tell us about yourself"
                        maxLength={200}
                      />
                    ) : (
                      <p className="profile-value">
                        {user.bio || "No bio added yet"}
                      </p>
                    )}
                  </div>

                  {/* Member Since */}
                  <div className="form__field">
                    <label>Member Since</label>
                    <p className="profile-value">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "Unknown"}
                    </p>
                  </div>
                </div>

                {/* Edit Actions */}
                {state.isEditing && (
                  <div className="profile-actions">
                    <button
                      className="btn btn--primary"
                      onClick={handleSaveProfile}
                      disabled={state.isSaving}
                    >
                      {state.isSaving ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      className="btn btn--secondary"
                      onClick={handleCancelEdit}
                      disabled={state.isSaving}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Danger Zone */}
              <div className="profile-danger-zone">
                <h3>Danger Zone</h3>
                <button className="btn btn--danger" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
