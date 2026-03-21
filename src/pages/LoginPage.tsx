/**
 * LoginPage Component
 * Handles user authentication with real-time feedback
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import { LoginForm } from "../components/forms/LoginForm";
import type { LoginFormData } from "../types/components";
import "./Pages.css";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isLoading, error: authError } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (credentials: LoginFormData) => {
    try {
      setError(null);
      await login(credentials.email, credentials.password);

      // Show success feedback
      toast.success("Login successful!");

      // Redirect to chat page after brief delay to show toast
      setTimeout(() => {
        navigate("/chat");
      }, 500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);

      // Show error toast
      toast.error(`Failed to login: ${errorMessage}`);
    }
  };

  const handleSignUpClick = () => {
    navigate("/signup");
  };

  return (
    <div className="page page--auth">
      <div className="auth-container">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-header">
            <h1 className="auth-title">Chat App</h1>
            <p className="auth-subtitle">Real-time messaging made simple</p>
          </div>

          {/* Login Form */}
          <LoginForm
            onSubmit={handleLogin}
            isLoading={isLoading}
            error={error || authError || undefined}
            onSignUpClick={handleSignUpClick}
          />

          {/* Footer */}
          <div className="auth-footer">
            <p className="auth-text">
              Don't have an account?{" "}
              <button
                className="auth-link"
                onClick={handleSignUpClick}
                disabled={isLoading}
              >
                Sign up here
              </button>
            </p>
          </div>
        </div>

        {/* Branding Section */}
        <div className="auth-info">
          <h2>Connect with others</h2>
          <ul className="auth-features">
            <li>✨ Real-time messaging</li>
            <li>👥 Create and join rooms</li>
            <li>🔔 Instant notifications</li>
            <li>🔐 Secure and private</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
