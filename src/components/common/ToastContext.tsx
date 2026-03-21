/**
 * Toast Context
 * Provides global toast notification management
 */

import React, {
  createContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { Toast, type ToastInternalProps } from "./Toast";
import type { ToastProps } from "../../types/components";

interface ToastItem extends ToastInternalProps {
  id: string;
}

export const ToastContext = createContext<{
  showToast: (toast: ToastProps) => string;
  dismissToast: (id: string) => void;
  clearAll: () => void;
} | null>(null);

interface ToastProviderProps {
  children: ReactNode;
  maxToasts?: number;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = 5,
  position = "top-right",
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: ToastProps): string => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      setToasts((prev) => {
        const newToasts = [
          ...prev,
          {
            ...toast,
            id,
            onClose: (toastId: string) => dismissToast(toastId),
          },
        ];

        // Keep only maxToasts items, removing oldest
        if (newToasts.length > maxToasts) {
          return newToasts.slice(-maxToasts);
        }

        return newToasts;
      });

      return id;
    },
    [maxToasts, dismissToast],
  );

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  const positionClasses = {
    "top-left": "toast-container--top-left",
    "top-right": "toast-container--top-right",
    "bottom-left": "toast-container--bottom-left",
    "bottom-right": "toast-container--bottom-right",
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast, clearAll }}>
      {children}
      <div
        className={`toast-container ${positionClasses[position]}`}
        aria-live="polite"
        role="region"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

/**
 * Custom Hook for Toast Notifications
 */
export const useToast = () => {
  const context = React.useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return {
    toast: (
      message: string,
      type: "success" | "error" | "warning" | "info" = "info",
    ) => {
      context.showToast({ message, type });
    },
    success: (message: string) =>
      context.showToast({ message, type: "success" }),
    error: (message: string) => context.showToast({ message, type: "error" }),
    warning: (message: string) =>
      context.showToast({ message, type: "warning" }),
    info: (message: string) => context.showToast({ message, type: "info" }),
    showToast: context.showToast,
    dismissToast: context.dismissToast,
    clearAll: context.clearAll,
  };
};
