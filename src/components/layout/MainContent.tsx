import React from "react";

interface MainContentProps {
  children: React.ReactNode;
}

/**
 * Main Content Area
 * Responsive container for chat, messages, and main interactions
 */
export const MainContent: React.FC<MainContentProps> = ({ children }) => {
  return (
    <main className="flex-1 flex flex-col h-full w-full bg-gray-900 min-w-0 overflow-hidden">
      {children}
    </main>
  );
};
