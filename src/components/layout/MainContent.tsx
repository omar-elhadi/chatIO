import React from 'react';

interface MainContentProps {
  children: React.ReactNode;
}

export const MainContent: React.FC<MainContentProps> = ({ children }) => {
  return (
    <main className="row-span-1 col-start-2 flex flex-col h-full bg-gray-900">
      {children}
    </main>
  );
};
