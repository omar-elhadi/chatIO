/**
 * SettingsPage Component
 * User settings with multiple tabs
 */

import React, { useState } from "react";
import { useAuth } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import type { AppSettings } from "../types/pages";
import "./Pages.css";

type SettingsTab = "account" | "privacy" | "notifications" | "about";

interface SettingsState {
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  success: boolean;
  activeTab: SettingsTab;
}

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const toast = useToast();

  const [state, setState] = useState<SettingsState>({
    isLoading: false,
    isSaving: false,
    error: null,
    success: false,
    activeTab: "account",
  });

  const [settings, setSettings] = useState<AppSettings>({
    theme: "light",
    language: "en",
    emailNotifications: true,
    pushNotifications: true,
    messageNotifications: true,
    roomNotifications: true,
    isPublic: true,
    allowDirectMessages: true,
    showOnlineStatus: true,
  });

  const handleSaveSettings = async () => {
    try {
      setState((prev) => ({ ...prev, isSaving: true, error: null }));

      // Simulate API call to save settings
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Settings saved successfully!");
      setState((prev) => ({
        ...prev,
        success: true,
      }));

      // Clear success message after 3 seconds
      setTimeout(() => {
        setState((prev) => ({ ...prev, success: false }));
      }, 3000);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to save settings";
      setState((prev) => ({ ...prev, error: errorMsg }));
      toast.error(`Failed to save settings: ${errorMsg}`);
    } finally {
      setState((prev) => ({ ...prev, isSaving: false }));
    }
  };

  const handleToggle = (key: keyof AppSettings) => {
    if (typeof settings[key] === "boolean") {
      setSettings((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    }
  };

  const handleSelectChange = (key: keyof AppSettings, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="page page--settings">
      <div className="settings-container">
        {/* Sidebar Navigation */}
        <div className="settings-sidebar">
          <h2>Settings</h2>
          <nav className="settings-nav">
            <button
              className={`settings-nav-item ${state.activeTab === "account" ? "active" : ""}`}
              onClick={() =>
                setState((prev) => ({ ...prev, activeTab: "account" }))
              }
            >
              Account
            </button>
            <button
              className={`settings-nav-item ${state.activeTab === "privacy" ? "active" : ""}`}
              onClick={() =>
                setState((prev) => ({ ...prev, activeTab: "privacy" }))
              }
            >
              Privacy
            </button>
            <button
              className={`settings-nav-item ${state.activeTab === "notifications" ? "active" : ""}`}
              onClick={() =>
                setState((prev) => ({ ...prev, activeTab: "notifications" }))
              }
            >
              Notifications
            </button>
            <button
              className={`settings-nav-item ${state.activeTab === "about" ? "active" : ""}`}
              onClick={() =>
                setState((prev) => ({ ...prev, activeTab: "about" }))
              }
            >
              About
            </button>
          </nav>
        </div>

        {/* Settings Content */}
        <div className="settings-content">
          {state.error && (
            <div className="settings-error" role="alert">
              <p>{state.error}</p>
            </div>
          )}

          {state.success && (
            <div className="settings-success" role="status">
              <p>✓ Settings saved successfully!</p>
            </div>
          )}

          {/* Account Settings */}
          {state.activeTab === "account" && (
            <div className="settings-section">
              <h3>Account Settings</h3>
              <p className="section-description">
                Manage your account information
              </p>

              <div className="settings-group">
                <div className="settings-item">
                  <label className="settings-label">Email</label>
                  <p className="settings-value">{user?.email}</p>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Username</label>
                  <p className="settings-value">{user?.username}</p>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Account Type</label>
                  <p className="settings-value">Free</p>
                </div>

                <div className="settings-item">
                  <button className="btn btn--secondary">
                    Change Password
                  </button>
                </div>

                <div className="settings-item">
                  <button className="btn btn--danger" onClick={logout}>
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Privacy Settings */}
          {state.activeTab === "privacy" && (
            <div className="settings-section">
              <h3>Privacy Settings</h3>
              <p className="section-description">
                Control your privacy preferences
              </p>

              <div className="settings-group">
                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">Public Profile</label>
                    <p className="settings-description">
                      Allow others to see your profile
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.isPublic}
                    onChange={() => handleToggle("isPublic")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">
                      Allow Direct Messages
                    </label>
                    <p className="settings-description">
                      Let other users send you direct messages
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.allowDirectMessages}
                    onChange={() => handleToggle("allowDirectMessages")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">Show Online Status</label>
                    <p className="settings-description">
                      Let others know when you are online
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.showOnlineStatus}
                    onChange={() => handleToggle("showOnlineStatus")}
                    disabled={state.isSaving}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {state.activeTab === "notifications" && (
            <div className="settings-section">
              <h3>Notification Settings</h3>
              <p className="section-description">
                Choose how you want to be notified
              </p>

              <div className="settings-group">
                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">
                      Email Notifications
                    </label>
                    <p className="settings-description">
                      Receive email updates about your account
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={() => handleToggle("emailNotifications")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">Push Notifications</label>
                    <p className="settings-description">
                      Get notified when important events happen
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={() => handleToggle("pushNotifications")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">
                      Message Notifications
                    </label>
                    <p className="settings-description">
                      Be notified of new messages
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.messageNotifications}
                    onChange={() => handleToggle("messageNotifications")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-toggle">
                  <div className="toggle-info">
                    <label className="settings-label">Room Notifications</label>
                    <p className="settings-description">
                      Be notified of room activities
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.roomNotifications}
                    onChange={() => handleToggle("roomNotifications")}
                    disabled={state.isSaving}
                  />
                </div>

                <div className="settings-item">
                  <label className="settings-label">Theme</label>
                  <select
                    value={settings.theme}
                    onChange={(e) =>
                      handleSelectChange("theme", e.target.value)
                    }
                    disabled={state.isSaving}
                    className="settings-select"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Language</label>
                  <select
                    value={settings.language}
                    onChange={(e) =>
                      handleSelectChange("language", e.target.value)
                    }
                    disabled={state.isSaving}
                    className="settings-select"
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* About Settings */}
          {state.activeTab === "about" && (
            <div className="settings-section">
              <h3>About</h3>
              <p className="section-description">
                Information about this application
              </p>

              <div className="settings-group">
                <div className="settings-item">
                  <label className="settings-label">App Version</label>
                  <p className="settings-value">1.0.0</p>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Build Date</label>
                  <p className="settings-value">March 2026</p>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Support</label>
                  <p className="settings-value">
                    <a href="mailto:support@example.com">support@example.com</a>
                  </p>
                </div>

                <div className="settings-item">
                  <label className="settings-label">Links</label>
                  <div className="settings-links">
                    <a href="/privacy">Privacy Policy</a>
                    <a href="/terms">Terms of Service</a>
                    <a href="/docs">Documentation</a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="settings-actions">
            <button
              className="btn btn--primary"
              onClick={handleSaveSettings}
              disabled={state.isSaving}
            >
              {state.isSaving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
