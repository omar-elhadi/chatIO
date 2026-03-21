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
    <main
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        backgroundColor: "var(--color-bg-primary)",
        color: "var(--color-text-primary)",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      {children}
    </main>
  );
};
