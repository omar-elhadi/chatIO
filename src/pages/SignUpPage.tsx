/**
 * SignUpPage Component
 * Handles user registration with password strength indicator
 */

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import { SignUpForm } from "../components/forms/SignUpForm";
import type { SignUpFormData } from "../types/components";
import "./Pages.css";

interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

const calculatePasswordStrength = (password: string): PasswordStrength => {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const strengths: PasswordStrength[] = [
    { score: 0, label: "Very Weak", color: "#ef4444" },
    { score: 1, label: "Weak", color: "#f97316" },
    { score: 2, label: "Fair", color: "#eab308" },
    { score: 3, label: "Good", color: "#84cc16" },
    { score: 4, label: "Strong", color: "#22c55e" },
    { score: 5, label: "Very Strong", color: "#16a34a" },
  ];

  return strengths[Math.min(score, 5)];
};

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Dummy password to calculate strength
  const dummyPassword = "";
  const passwordStrength = useMemo(
    () => calculatePasswordStrength(dummyPassword),
    [dummyPassword],
  );

  const handleSignUp = async (credentials: SignUpFormData) => {
    try {
      setError(null);

      // Validate terms acceptance
      if (!termsAccepted) {
        const termsError = "You must accept the terms and conditions";
        setError(termsError);
        toast.error(termsError);
        return;
      }

      // Create account
      await register(
        credentials.email,
        credentials.password,
        credentials.username,
      );

      // Show success feedback
      toast.success("Account created! Redirecting to login...");

      // Redirect to login page
      setTimeout(() => {
        navigate("/login");
      }, 500);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Registration failed";
      setError(errorMessage);

      // Show error toast
      toast.error(`Failed to create account: ${errorMessage}`);
    }
  };

  const handleLoginClick = () => {
    navigate("/login");
  };

  return (
    <div className="page page--auth">
      <div className="auth-container">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-header">
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">
              Join our community and start chatting
            </p>
          </div>

          {/* Sign Up Form */}
          <SignUpForm
            onSubmit={handleSignUp}
            isLoading={isLoading}
            errors={error ? { email: error } : undefined}
            onLoginClick={handleLoginClick}
          />

          {/* Password Strength Indicator */}
          {dummyPassword && (
            <div className="password-strength">
              <div className="password-strength__label">
                Password strength:{" "}
                <span
                  className="password-strength__value"
                  style={{ color: passwordStrength.color }}
                >
                  {passwordStrength.label}
                </span>
              </div>
              <div className="password-strength__bar">
                <div
                  className="password-strength__fill"
                  style={{
                    width: `${(passwordStrength.score / 5) * 100}%`,
                    backgroundColor: passwordStrength.color,
                  }}
                />
              </div>
            </div>
          )}

          {/* Terms Acceptance */}
          <div className="form__checkbox">
            <input
              type="checkbox"
              id="accept-terms"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              disabled={isLoading}
              aria-label="Accept terms and conditions"
            />
            <label htmlFor="accept-terms">
              I agree to the{" "}
              <a href="/terms" className="auth-link">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="/privacy" className="auth-link">
                Privacy Policy
              </a>
            </label>
          </div>

          {/* Footer */}
          <div className="auth-footer">
            <p className="auth-text">
              Already have an account?{" "}
              <button
                className="auth-link"
                onClick={handleLoginClick}
                disabled={isLoading}
              >
                Login here
              </button>
            </p>
          </div>
        </div>

        {/* Branding Section */}
        <div className="auth-info">
          <h2>Why join us?</h2>
          <ul className="auth-features">
            <li>💬 Connect with communities</li>
            <li>🚀 Fast and reliable</li>
            <li>🛡️ Your privacy matters</li>
            <li>📱 Works everywhere</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
