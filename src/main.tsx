import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ErrorBoundary, ToastProvider } from "./components/common";
import "./index.css";
import {
  LoginPage,
  SignUpPage,
  ChatPage,
  ProfilePage,
  SettingsPage,
} from "./pages";

const root = createRoot(document.getElementById("root")!);

root.render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            {/* Chat Routes */}
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/private/:userId" element={<ChatPage />} />

            {/* User Routes */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Default redirect to login */}
            <Route path="/" element={<LoginPage />} />
          </Routes>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
