import React from "react";
import type { ModalProps } from "../../types/components";
import "./Modal.css";

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  size = "md",
  className = "",
}) => {
  if (!isOpen) return null;

  // Escape key handler
  React.useEffect(() => {
    if (!closeOnEscape) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [closeOnEscape, onClose]);

  // Focus trap - keep focus within modal
  React.useEffect(() => {
    const dialog = document.querySelector('[role="dialog"]');
    if (dialog) {
      const previouslyFocused = document.activeElement as HTMLElement;
      const focusableElements = dialog.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements[0] as HTMLElement;

      if (firstElement) {
        firstElement.focus();
      }

      return () => {
        previouslyFocused?.focus();
      };
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  const sizeClasses = {
    sm: "modal--sm",
    md: "modal--md",
    lg: "modal--lg",
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
      aria-hidden="true"
    >
      <div
        className={`modal ${sizeClasses[size]} ${className}`}
        role="dialog"
        aria-labelledby={title ? "modal-title" : undefined}
        aria-modal="true"
      >
        {title && (
          <div className="modal__header">
            <h2 id="modal-title" className="modal__title">
              {title}
            </h2>
            <button
              className="modal__close"
              onClick={onClose}
              aria-label="Close dialog"
              type="button"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  d="M18 6L6 18M6 6l12 12"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )}

        <div className="modal__content">{children}</div>

        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>
  );
};
