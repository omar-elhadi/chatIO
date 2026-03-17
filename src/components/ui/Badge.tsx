import React from "react";

interface BadgeProps {
  children?: React.ReactNode;
  variant?: "default" | "online" | "offline" | "unread" | "status";
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "default",
}) => {
  const variantClasses = {
    default: "bg-gray-600 text-gray-100",
    online: "bg-green-600 text-white",
    offline: "bg-gray-600 text-gray-300",
    unread:
      "bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs",
    status: "bg-purple-600 text-white",
  };

  return (
    <span
      className={`inline-block px-2 py-1 rounded text-xs font-medium ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
};
