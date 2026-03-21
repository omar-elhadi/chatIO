import React, { useState } from "react";

interface AppLayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  mainContent: React.ReactNode;
  rightPanel?: React.ReactNode;
}

/**
 * Responsive App Layout
 * - Mobile (<768px): Sidebar hidden (drawer), full-width chat
 * - Tablet (768-1024px): Narrow sidebar, 60% chat, 40% right panel
 * - Desktop (>1024px): 3-column layout with sidebar, chat, members
 */
export const AppLayout: React.FC<AppLayoutProps> = ({
  header,
  sidebar,
  mainContent,
  rightPanel,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-gray-900 flex flex-col"
      style={{ height: "100vh" }}
    >
      {/* Header - spans full width */}
      <div className="flex-shrink-0 bg-gray-800 border-b border-gray-700 z-30">
        {header}
      </div>

      {/* Main Layout Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Mobile: Drawer Sidebar (overlay) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
            role="presentation"
            aria-label="Close sidebar"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed left-0 top-16 bottom-0 w-64 bg-gray-800 border-r border-gray-700 z-30
            transform transition-transform duration-300 ease-in-out overflow-y-auto
            md:static md:transform-none md:w-64 md:relative md:top-auto
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          `}
          aria-label="Sidebar navigation"
        >
          {sidebar}
        </aside>

        {/* Main Content + Right Panel */}
        <div className="flex-1 flex flex-col md:flex-row min-w-0 overflow-hidden">
          {/* Main Chat Area */}
          <main
            className="flex-1 flex flex-col min-w-0 overflow-hidden"
            role="main"
          >
            {mainContent}
          </main>

          {/* Right Panel (hidden on mobile, shown on tablet+) */}
          {rightPanel && (
            <aside
              className="hidden lg:flex flex-col w-full lg:w-96 bg-gray-800 border-l border-gray-700 overflow-y-auto"
              aria-label="Members and details panel"
            >
              {rightPanel}
            </aside>
          )}
        </div>
      </div>

      {/* Mobile Menu Toggle - injected into header via props */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="md:hidden fixed left-4 top-4 z-40 p-2 hover:bg-gray-700 rounded-md transition"
        aria-label={sidebarOpen ? "Close sidebar menu" : "Open sidebar menu"}
        aria-expanded={sidebarOpen}
        aria-controls="sidebar"
        id="sidebar-toggle"
      >
        <svg
          className="w-6 h-6 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
          />
        </svg>
      </button>
    </div>
  );
};
