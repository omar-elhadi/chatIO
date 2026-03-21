import React from "react";
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from "lucide-react";

export type ErrorLevel = "error" | "warning" | "info" | "success";

interface ErrorMessageProps {
  message: string;
  level?: ErrorLevel;
  icon?: React.ReactNode;
  onDismiss?: () => void;
  onClose?: () => void; // Backward compatibility
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  showIcon?: boolean;
}

/**
 * Enhanced Error Message Component
 * Shows errors, warnings, info, and success messages
 */
export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  level = "error",
  icon,
  onDismiss,
  onClose,
  action,
  className = "",
  showIcon = true,
}) => {
  const handleDismiss = onDismiss || onClose;

  const icons: Record<ErrorLevel, React.ReactNode> = {
    error: <AlertCircle className="w-5 h-5" />,
    warning: <AlertTriangle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
    success: <CheckCircle className="w-5 h-5" />,
  };

  const bgColors: Record<ErrorLevel, string> = {
    error: "bg-red-900 border-red-700",
    warning: "bg-yellow-900 border-yellow-700",
    info: "bg-blue-900 border-blue-700",
    success: "bg-green-900 border-green-700",
  };

  const textColors: Record<ErrorLevel, string> = {
    error: "text-red-100",
    warning: "text-yellow-100",
    info: "text-blue-100",
    success: "text-green-100",
  };

  const iconColors: Record<ErrorLevel, string> = {
    error: "text-red-400",
    warning: "text-yellow-400",
    info: "text-blue-400",
    success: "text-green-400",
  };

  return (
    <div
      className={`rounded-lg border ${bgColors[level]} ${textColors[level]} p-4 flex gap-3 ${className}`}
      role="alert"
      aria-live="polite"
      aria-atomic="true"
    >
      {showIcon && (
        <div className={`flex-shrink-0 ${iconColors[level]}`}>
          {icon || icons[level]}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{message}</p>
        {action && (
          <button
            onClick={action.onClick}
            className="mt-2 text-sm font-medium underline hover:opacity-80 transition-opacity"
          >
            {action.label}
          </button>
        )}
      </div>

      {handleDismiss && (
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 hover:bg-black hover:bg-opacity-20 rounded transition-colors"
          aria-label="Dismiss message"
          title="Dismiss"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

/**
 * Inline Error Component for Form Fields
 */
interface InlineErrorProps {
  message?: string;
  className?: string;
}

export const InlineError: React.FC<InlineErrorProps> = ({
  message,
  className = "",
}) => {
  if (!message) return null;

  return (
    <div
      className={`flex items-center gap-1 text-red-400 text-sm mt-1 ${className}`}
      role="alert"
    >
      <AlertCircle size={14} />
      <span>{message}</span>
    </div>
  );
};

/**
 * Field Error Component (for form validation)
 */
interface FieldErrorProps {
  error?: string;
  touched?: boolean;
}

export const FieldError: React.FC<FieldErrorProps> = ({ error, touched }) => {
  if (!error || !touched) return null;

  return (
    <div
      className="text-red-400 text-sm mt-1 flex items-center gap-1"
      role="alert"
    >
      <AlertCircle size={14} />
      {error}
    </div>
  );
};

/**
 * Connection Error Component
 */
interface ConnectionErrorProps {
  isOffline: boolean;
  onRetry?: () => void;
}

export const ConnectionError: React.FC<ConnectionErrorProps> = ({
  isOffline,
  onRetry,
}) => {
  if (!isOffline) return null;

  return (
    <ErrorMessage
      level="warning"
      message="Connection lost. Trying to reconnect..."
      action={
        onRetry
          ? {
              label: "Retry Now",
              onClick: onRetry,
            }
          : undefined
      }
      className="rounded-none border-l-0 border-r-0 border-t"
    />
  );
};
