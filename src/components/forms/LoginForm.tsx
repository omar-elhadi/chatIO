/**
 * LoginForm Component
 * Handles user login with email and password
 */

import React, { useState } from "react";
import type { LoginFormData, LoginFormProps } from "../../types/components";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { useToast } from "../common/ToastContext";
import "./Forms.css";

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  isLoading = false,
  error,
  onSignUpClick,
  onForgotPassword,
}) => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Partial<Record<keyof LoginFormData, string>>
  >({});

  const toast = useToast();

  const validateForm = (): boolean => {
    const errors: typeof validationErrors = {};

    // Email validation
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    }

    // Password validation
    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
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
      const message = err instanceof Error ? err.message : "Login failed";
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form form--login">
      <h1 className="form__title">Welcome Back</h1>

      {error && (
        <div className="form__error" role="alert">
          {error}
        </div>
      )}

      <Input
        label="Email Address"
        type="email"
        placeholder="your@email.com"
        value={formData.email}
        onChange={(e) => {
          setFormData({ ...formData, email: e.target.value });
          if (validationErrors.email) {
            setValidationErrors({ ...validationErrors, email: "" });
          }
        }}
        error={validationErrors.email}
        disabled={isLoading}
        required
        fullWidth
      />

      <div className="form__field">
        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Enter your password"
          value={formData.password}
          onChange={(e) => {
            setFormData({ ...formData, password: e.target.value });
            if (validationErrors.password) {
              setValidationErrors({ ...validationErrors, password: "" });
            }
          }}
          error={validationErrors.password}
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
      </div>

      <div className="form__checkbox">
        <input
          type="checkbox"
          id="remember-me"
          checked={formData.rememberMe || false}
          onChange={(e) =>
            setFormData({ ...formData, rememberMe: e.target.checked })
          }
          disabled={isLoading}
        />
        <label htmlFor="remember-me">Remember me</label>
      </div>

      {onForgotPassword && (
        <button
          type="button"
          className="form__link"
          onClick={onForgotPassword}
          disabled={isLoading}
        >
          Forgot password?
        </button>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={isLoading}
        disabled={isLoading}
      >
        Sign In
      </Button>

      {onSignUpClick && (
        <div className="form__footer">
          Don't have an account?{" "}
          <button
            type="button"
            className="form__link"
            onClick={onSignUpClick}
            disabled={isLoading}
          >
            Create one
          </button>
        </div>
      )}
    </form>
  );
};
