import React from "react";
import type { LoadingSpinnerProps } from "../../types/components";
import "./LoadingSpinner.css";

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  fullScreen = false,
  message,
  "aria-label": ariaLabel,
}) => {
  const sizeClasses = {
    sm: "spinner--sm",
    md: "spinner--md",
    lg: "spinner--lg",
  };

  const containerClass = fullScreen
    ? "spinner-container--full-screen"
    : "spinner-container";

  const spinner = (
    <div className={`spinner-container ${sizeClasses[size]}`}>
      <div
        className="spinner"
        role="status"
        aria-label={ariaLabel || "Loading"}
      >
        <div className="spinner__ring"></div>
        <div className="spinner__ring"></div>
        <div className="spinner__ring"></div>
      </div>
      {message && <p className="spinner__message">{message}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className={containerClass}>{spinner}</div>;
  }

  return spinner;
};
