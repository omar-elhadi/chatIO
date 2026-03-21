/**
 * Button Component
 * Versatile button with multiple variants, sizes, and states
 */

import React from "react";
import type { ButtonProps } from "../../types/components";
import "./Button.css";

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      children,
      disabled = false,
      loading = false,
      fullWidth = false,
      iconBefore,
      iconAfter,
      className = "",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    // Build class string
    const baseClasses = `btn btn--${variant} btn--${size}`;
    const stateClasses = isDisabled ? "btn--disabled" : "";
    const widthClasses = fullWidth ? "btn--full-width" : "";
    const finalClassName =
      `${baseClasses} ${stateClasses} ${widthClasses} ${className}`.trim();

    return (
      <button
        ref={ref}
        className={finalClassName}
        disabled={isDisabled}
        aria-busy={loading}
        {...props}
      >
        <span className="btn__content">
          {loading && <span className="btn__spinner" aria-hidden="true" />}
          {!loading && iconBefore && (
            <span className="btn__icon btn__icon--before">{iconBefore}</span>
          )}
          {children}
          {!loading && iconAfter && (
            <span className="btn__icon btn__icon--after">{iconAfter}</span>
          )}
        </span>
      </button>
    );
  },
);

Button.displayName = "Button";
