import React, { useState } from "react";
import { Menu, X } from "lucide-react";

interface AppLayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  mainContent: React.ReactNode;
  rightPanel?: React.ReactNode;
}

/**
 * Responsive App Layout
 * - Mobile (<768px): Sidebar hidden (drawer), full-width chat
 * - Tablet (768-1024px): Sidebar visible, chat, optional right panel
 * - Desktop (>1024px): 3-column layout with sidebar, chat, members panel
 */
export const AppLayout: React.FC<AppLayoutProps> = ({
  header,
  sidebar,
  mainContent,
  rightPanel,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      {/* Header - spans full width */}
      <div className="app-header">
        {/* Mobile: Menu Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mobile-menu-toggle"
          aria-label={sidebarOpen ? "Close sidebar menu" : "Open sidebar menu"}
          aria-expanded={sidebarOpen}
          aria-controls="app-sidebar"
          id="sidebar-toggle"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Header Content */}
        {header}
      </div>

      {/* Main Layout Container */}
      <div className="app-main">
        {/* Mobile: Backdrop Overlay */}
        {sidebarOpen && (
          <div
            className="app-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            role="presentation"
            aria-label="Close sidebar"
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`app-sidebar ${sidebarOpen ? "open" : ""}`}
          id="app-sidebar"
          aria-label="Sidebar navigation"
        >
          {sidebar}
        </aside>

        {/* Main Content + Right Panel */}
        <div className="app-content flex-row">
          {/* Main Chat Area */}
          <main className="flex-1 flex-col overflow-hidden" role="main">
            {mainContent}
          </main>

          {/* Right Panel (hidden on mobile, shown on lg screens) */}
          {rightPanel && (
            <aside
              className="app-right-panel"
              aria-label="Members and details panel"
            >
              {rightPanel}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
