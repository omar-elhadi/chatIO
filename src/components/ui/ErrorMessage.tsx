import React from 'react';

interface ErrorMessageProps {
  message: string;
  onClose?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onClose }) => {
  return (
    <div className="bg-red-900 border border-red-700 rounded-md p-4 flex items-center justify-between">
      <p className="text-red-100">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="text-red-300 hover:text-red-100 transition"
        >
          ✕
        </button>
      )}
    </div>
  );
};
