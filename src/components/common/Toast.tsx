/**
 * Toast Component
 * Temporary notification messages with auto-dismiss
 */

import React, { useEffect } from "react";
import type { ToastProps } from "../../types/components";
import "./Toast.css";

export interface ToastInternalProps extends Omit<ToastProps, "onClose"> {
  id: string;
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastInternalProps> = ({
  id,
  type,
  message,
  duration = 4000,
  onClose,
  action,
}) => {
  useEffect(() => {
    if (duration && duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, id, onClose]);

  const getIcon = () => {
    switch (type) {
      case "success":
        return (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            />
          </svg>
        );
      case "error":
        return (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            />
          </svg>
        );
      case "warning":
        return (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            />
          </svg>
        );
      case "info":
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            />
          </svg>
        );
    }
  };

  return (
    <div
      className={`toast toast--${type} animate-slide-in`}
      role="status"
      aria-live="polite"
    >
      <div className="toast__icon">{getIcon()}</div>

      <div className="toast__content">
        <p className="toast__message">{message}</p>
      </div>

      {action && (
        <button
          className="toast__action"
          onClick={() => {
            action.onClick();
            onClose(id);
          }}
        >
          {action.label}
        </button>
      )}

      <button
        className="toast__close"
        onClick={() => onClose(id)}
        aria-label="Close notification"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M8.146 4.646a.5.5 0 01.708 0l3.604 3.604a.5.5 0 01-.708.708L8.5 5.854l-3.354 3.354a.5.5 0 01-.708-.708l3.604-3.604z"
          />
          <path
            fillRule="evenodd"
            d="M8.146 11.354a.5.5 0 01.708 0l3.604-3.604a.5.5 0 01-.708-.708L8.5 10.146l-3.354-3.354a.5.5 0 01-.708.708l3.604 3.604z"
          />
        </svg>
      </button>
    </div>
  );
};
