/**
 * Input Component
 * Text input with validation, error states, and accessibility features
 */

import React, { useState } from "react";
import type { InputProps } from "../../types/components";
import "./Input.css";

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = "text",
      placeholder,
      value,
      onChange,
      label,
      error,
      helperText,
      disabled = false,
      success = false,
      prefix,
      suffix,
      required = false,
      fullWidth = false,
      className = "",
      "aria-label": ariaLabel,
      "aria-errormessage": ariaErrorMessage,
      ...props
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const inputId =
      props.id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const helperId = helperText ? `${inputId}-helper` : undefined;

    // Build class names
    const containerClasses = `input-wrapper ${fullWidth ? "input-wrapper--full-width" : ""}`;
    const inputClasses = `
      input
      ${isFocused ? "input--focused" : ""}
      ${error ? "input--error" : ""}
      ${success ? "input--success" : ""}
      ${disabled ? "input--disabled" : ""}
      ${prefix ? "input--with-prefix" : ""}
      ${suffix ? "input--with-suffix" : ""}
      ${className}
    `.trim();

    return (
      <div className={containerClasses}>
        {label && (
          <label htmlFor={inputId} className="input__label">
            {label}
            {required && (
              <span className="input__required" aria-label="required">
                *
              </span>
            )}
          </label>
        )}

        <div className="input__container">
          {prefix && (
            <div className="input__affix input__affix--before">{prefix}</div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={type}
            className={inputClasses}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            aria-label={ariaLabel || label}
            aria-errormessage={ariaErrorMessage || errorId}
            aria-invalid={!!error}
            aria-describedby={helperId}
            required={required}
            {...props}
          />

          {suffix && (
            <div className="input__affix input__affix--after">{suffix}</div>
          )}

          {error && (
            <svg
              className="input__error-icon"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="8" />
              <text
                x="8"
                y="11"
                textAnchor="middle"
                fill="white"
                fontSize="10"
                fontWeight="bold"
              >
                !
              </text>
            </svg>
          )}

          {success && (
            <svg
              className="input__success-icon"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="8" />
              <path
                d="M6.5 9.5L5 8m0 0l-1-1m1 1l2.5 2.5 3.5-3.5"
                stroke="white"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          )}
        </div>

        {error && (
          <div id={errorId} className="input__error-text" role="alert">
            {error}
          </div>
        )}

        {helperText && !error && (
          <div id={helperId} className="input__helper-text">
            {helperText}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
