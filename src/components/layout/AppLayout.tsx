import React from 'react';

interface AppLayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  mainContent: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  header,
  sidebar,
  mainContent,
}) => {
  return (
    <div
      className="min-h-screen bg-gray-900 grid"
      style={{
        gridTemplateColumns: '18.75rem 1fr',
        gridTemplateRows: '5rem 1fr',
        height: '100vh',
      }}
    >
      {header}
      {sidebar}
      {mainContent}
    </div>
  );
};
