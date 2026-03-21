/**
 * SignUpForm Component
 * Handles user registration with validation
 */

import React, { useState } from "react";
import type { SignUpFormData, SignUpFormProps } from "../../types/components";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { useToast } from "../common/ToastContext";
import "./Forms.css";

type ValidationErrors = Partial<Record<keyof SignUpFormData, string>>;

export const SignUpForm: React.FC<SignUpFormProps> = ({
  onSubmit,
  isLoading = false,
  errors: formErrors = {},
  onLoginClick,
}) => {
  const [formData, setFormData] = useState<SignUpFormData>({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );
  const [passwordStrength, setPasswordStrength] = useState<
    "weak" | "medium" | "strong"
  >("weak");

  const toast = useToast();

  // Calculate password strength
  const calculatePasswordStrength = (
    password: string,
  ): "weak" | "medium" | "strong" => {
    if (password.length < 8) return "weak";
    if (
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
        password,
      )
    ) {
      return "strong";
    }
    if (/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return "strong";
    }
    return "medium";
  };

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    // Email validation
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Username validation
    if (!formData.username.trim()) {
      errors.username = "Username is required";
    } else if (formData.username.length < 3) {
      errors.username = "Username must be at least 3 characters";
    } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
      errors.username =
        "Username can only contain letters, numbers, underscores, and hyphens";
    }

    // Password validation
    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    // Terms agreement
    if (!formData.agreeToTerms) {
      errors.agreeToTerms = "You must agree to the terms and conditions";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Registration failed";
      toast.error(message);
    }
  };

  const handlePasswordChange = (value: string) => {
    setFormData({ ...formData, password: value });
    setPasswordStrength(calculatePasswordStrength(value));
    if (validationErrors.password) {
      setValidationErrors({ ...validationErrors, password: "" });
    }
  };

  const mergedErrors = { ...validationErrors, ...formErrors };

  return (
    <form onSubmit={handleSubmit} className="form form--signup">
      <h1 className="form__title">Create Account</h1>

      <Input
        label="Email Address"
        type="email"
        placeholder="your@email.com"
        value={formData.email}
        onChange={(e) => {
          setFormData({ ...formData, email: e.target.value });
          if (mergedErrors.email) {
            setValidationErrors({ ...validationErrors, email: "" });
          }
        }}
        error={mergedErrors.email}
        disabled={isLoading}
        required
        fullWidth
      />

      <Input
        label="Username"
        type="text"
        placeholder="Choose a username"
        value={formData.username}
        onChange={(e) => {
          setFormData({ ...formData, username: e.target.value });
          if (mergedErrors.username) {
            setValidationErrors({ ...validationErrors, username: "" });
          }
        }}
        error={mergedErrors.username}
        disabled={isLoading}
        required
        fullWidth
        helperText="Letters, numbers, underscores, and hyphens only"
      />

      <div className="form__field">
        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Create a strong password"
          value={formData.password}
          onChange={(e) => handlePasswordChange(e.target.value)}
          error={mergedErrors.password}
          disabled={isLoading}
          required
          fullWidth
          suffix={
            <button
              type="button"
              className="form__toggle-password"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          }
        />

        {formData.password && (
          <div
            className={`form__password-strength form__password-strength--${passwordStrength}`}
          >
            <div className="form__password-strength-bar"></div>
            <span className="form__password-strength-label">
              Strength: <strong>{passwordStrength}</strong>
            </span>
          </div>
        )}
      </div>

      <Input
        label="Confirm Password"
        type={showPassword ? "text" : "password"}
        placeholder="Confirm your password"
        value={formData.confirmPassword}
        onChange={(e) => {
          setFormData({ ...formData, confirmPassword: e.target.value });
          if (mergedErrors.confirmPassword) {
            setValidationErrors({ ...validationErrors, confirmPassword: "" });
          }
        }}
        error={mergedErrors.confirmPassword}
        disabled={isLoading}
        required
        fullWidth
      />

      <div className="form__checkbox">
        <input
          type="checkbox"
          id="agree-terms"
          checked={formData.agreeToTerms}
          onChange={(e) => {
            setFormData({ ...formData, agreeToTerms: e.target.checked });
            if (mergedErrors.agreeToTerms) {
              setValidationErrors({ ...validationErrors, agreeToTerms: "" });
            }
          }}
          disabled={isLoading}
        />
        <label htmlFor="agree-terms">
          I agree to the{" "}
          <a href="/terms" target="_blank" rel="noopener noreferrer">
            terms and conditions
          </a>
        </label>
      </div>

      {mergedErrors.agreeToTerms && (
        <div className="form__field-error">{mergedErrors.agreeToTerms}</div>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={isLoading}
        disabled={isLoading}
      >
        Create Account
      </Button>

      {onLoginClick && (
        <div className="form__footer">
          Already have an account?{" "}
          <button
            type="button"
            className="form__link"
            onClick={onLoginClick}
            disabled={isLoading}
          >
            Sign in
          </button>
        </div>
      )}
    </form>
  );
};
