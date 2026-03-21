/**
 * Page-Level TypeScript Types
 * Ensures strict typing across all page components
 * No `any` types allowed
 */

/* ============================================================================
   AUTH PAGES
   =========================================================================== */

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignUpCredentials extends LoginCredentials {
  username: string;
  acceptTerms?: boolean;
}

export interface AuthState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
}

/* ============================================================================
   CHAT PAGE
   =========================================================================== */

export interface Room {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  bio?: string;
  status?: "online" | "offline" | "away";
  createdAt?: string;
}

export interface ChatPageState {
  activeRoom: Room | null;
  rooms: Room[];
  messages: Message[];
  selectedMembers: User[];
  isLoading: boolean;
  error: string | null;
  isLoadingMessages: boolean;
  isSendingMessage: boolean;
}

export interface CreateRoomFormData {
  name: string;
  description?: string;
}

export interface JoinRoomData {
  roomId: string;
}

/* ============================================================================
   PROFILE PAGE
   =========================================================================== */

export interface ProfileState {
  user: User | null;
  isLoading: boolean;
  isEditing: boolean;
  isSaving: boolean;
  error: string | null;
  success: boolean;
}

export interface EditProfileFormData {
  username: string;
  bio?: string;
  avatar?: string;
}

/* ============================================================================
   SETTINGS PAGE
   =========================================================================== */

export interface SettingsState {
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  success: boolean;
  activeTab: "account" | "privacy" | "notifications" | "about";
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  messageNotifications: boolean;
  roomNotifications: boolean;
}

export interface PrivacySettings {
  isPublic: boolean;
  allowDirectMessages: boolean;
  showOnlineStatus: boolean;
}

export interface AppSettings extends NotificationSettings, PrivacySettings {
  theme: "light" | "dark";
  language: string;
}

/* ============================================================================
   MODAL DATA
   =========================================================================== */

export interface UserProfileModalProps {
  isOpen: boolean;
  userId: string;
  onClose: () => void;
}

export interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (room: Room) => void;
}

export interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (room: Room) => void;
}
