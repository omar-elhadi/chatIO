/**
 * Component TypeScript Interfaces
 * Ensures strict typing across the component library
 * No `any` types allowed
 */

import React from "react";

/* ============================================================================
   COMMON/UI COMPONENTS
   =========================================================================== */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button style variant */
  variant?: "primary" | "secondary" | "danger" | "success" | "ghost";
  /** Button size */
  size?: "sm" | "md" | "lg";
  /** Disable the button */
  disabled?: boolean;
  /** Show loading state */
  loading?: boolean;
  /** Button content */
  children: React.ReactNode;
  /** Click handler */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Full width button */
  fullWidth?: boolean;
  /** Icon displayed before text */
  iconBefore?: React.ReactNode;
  /** Icon displayed after text */
  iconAfter?: React.ReactNode;
  /** ARIA label for accessibility */
  "aria-label"?: string;
}

export interface InputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "prefix" | "suffix"
> {
  /** Input type */
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "tel"
    | "url"
    | "date"
    | "search";
  /** Input placeholder */
  placeholder?: string;
  /** Current input value */
  value: string;
  /** Change handler */
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Associated label text */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Helper text below input */
  helperText?: string;
  /** Disable the input */
  disabled?: boolean;
  /** Show success state */
  success?: boolean;
  /** Prefix content - displayed before input */
  prefix?: React.ReactNode;
  /** Suffix content - displayed after input */
  suffix?: React.ReactNode;
  /** Required field indicator */
  required?: boolean;
  /** Full width input */
  fullWidth?: boolean;
  /** ARIA label */
  "aria-label"?: string;
  /** ARIA errormessage */
  "aria-errormessage"?: string;
}

export interface TextAreaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "onChange"
> {
  /** TextArea label */
  label?: string;
  /** Current value */
  value: string;
  /** Change handler */
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  /** Error message */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Disable the textarea */
  disabled?: boolean;
  /** Required field indicator */
  required?: boolean;
  /** Full width */
  fullWidth?: boolean;
}

export interface ToastProps {
  /** Toast type/severity */
  type: "success" | "error" | "warning" | "info";
  /** Toast message */
  message: string;
  /** Auto-dismiss duration in milliseconds */
  duration?: number;
  /** Close callback */
  onClose?: () => void;
  /** Optional action button */
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface LoadingSpinnerProps {
  /** Spinner size */
  size?: "sm" | "md" | "lg";
  /** Show full screen overlay */
  fullScreen?: boolean;
  /** Optional message */
  message?: string;
  /** ARIA label */
  "aria-label"?: string;
}

export interface ModalProps {
  /** Is modal open */
  isOpen: boolean;
  /** Close callback */
  onClose: () => void;
  /** Modal title */
  title?: string;
  /** Modal content */
  children: React.ReactNode;
  /** Modal footer content */
  footer?: React.ReactNode;
  /** Click outside to close */
  closeOnBackdropClick?: boolean;
  /** Close on escape key */
  closeOnEscape?: boolean;
  /** Modal size */
  size?: "sm" | "md" | "lg";
  /** Additional CSS class */
  className?: string;
}

export interface BadgeProps {
  /** Badge variant */
  variant?: "primary" | "success" | "warning" | "danger" | "info" | "default";
  /** Badge content */
  children: React.ReactNode;
  /** Badge size */
  size?: "sm" | "md" | "lg";
  /** Icon before text */
  icon?: React.ReactNode;
  /** Click handler (optional) */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export interface ConfirmDialogProps {
  /** Is dialog open */
  isOpen: boolean;
  /** Dialog title */
  title: string;
  /** Dialog message */
  message: string;
  /** Confirm button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Confirm handler */
  onConfirm: () => void;
  /** Cancel/close handler */
  onCancel: () => void;
  /** Danger action (red button) */
  isDanger?: boolean;
  /** Loading state */
  isLoading?: boolean;
}

export interface ErrorMessageProps {
  /** Error message text */
  message?: string;
  /** Show error icon */
  showIcon?: boolean;
  /** Additional CSS class */
  className?: string;
  /** Dismiss handler */
  onDismiss?: () => void;
}

/* ============================================================================
   LAYOUT COMPONENTS
   =========================================================================== */

export interface MainLayoutProps {
  /** Main content */
  children: React.ReactNode;
  /** Show mobile hamburger */
  showMobileMenu?: boolean;
  /** Mobile menu toggle */
  onToggleMobileMenu?: () => void;
}

export interface HeaderProps {
  /** Unread notification count */
  unreadCount?: number;
  /** Logout callback */
  onLogout?: () => void;
  /** Current room/channel name */
  currentRoomName?: string;
  /** User info */
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

export interface SidebarProps {
  /** Rooms list */
  rooms?: Room[];
  /** Active room ID */
  activeRoomId?: string;
  /** Room selection handler */
  onSelectRoom: (roomId: string) => void;
  /** Create room callback */
  onCreateRoom?: () => void;
  /** Search handler */
  onSearch?: (query: string) => void;
  /** Is loading */
  isLoading?: boolean;
}

export interface RightPanelProps {
  /** Current room ID */
  roomId?: string;
  /** Room members */
  members?: Member[];
  /** Room info */
  roomInfo?: {
    name: string;
    description?: string;
    createdAt: Date;
    memberCount: number;
  };
  /** Active tab */
  activeTab?: "members" | "info";
  /** Tab change handler */
  onTabChange?: (tab: "members" | "info") => void;
}

/* ============================================================================
   FORM COMPONENTS
   =========================================================================== */

export interface LoginFormProps {
  /** Form submission handler */
  onSubmit: (data: LoginFormData) => Promise<void>;
  /** Loading state */
  isLoading?: boolean;
  /** Form-level error message */
  error?: string;
  /** Sign up link handler */
  onSignUpClick?: () => void;
  /** Forgot password handler */
  onForgotPassword?: () => void;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignUpFormProps {
  /** Form submission handler */
  onSubmit: (data: SignUpFormData) => Promise<void>;
  /** Loading state */
  isLoading?: boolean;
  /** Form-level errors */
  errors?: Partial<Record<keyof SignUpFormData, string>>;
  /** Login link handler */
  onLoginClick?: () => void;
}

export interface SignUpFormData {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

export interface CreateRoomFormProps {
  /** Form submission handler */
  onSubmit: (data: CreateRoomFormData) => Promise<void>;
  /** Loading state */
  isLoading?: boolean;
  /** Form-level error */
  error?: string;
  /** Form cancel handler */
  onCancel?: () => void;
}

export interface CreateRoomFormData {
  name: string;
  description?: string;
  isPrivate?: boolean;
}

/* ============================================================================
   DOMAIN MODELS
   =========================================================================== */

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  status?: "online" | "away" | "offline" | "dnd";
  lastSeen?: Date;
  createdAt: Date;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  ownerId: string;
  memberCount: number;
  members?: Member[];
  lastMessage?: Message;
  createdAt: Date;
  updatedAt: Date;
}

export interface Member {
  id: string;
  userId: string;
  roomId: string;
  user: User;
  joinedAt: Date;
  role?: "admin" | "moderator" | "member";
}

export interface Message {
  id: string;
  content: string;
  userId: string;
  roomId?: string;
  recipientId?: string;
  user: User;
  createdAt: Date;
  updatedAt: Date;
  edited?: boolean;
  reactions?: Record<string, string[]>;
}

export interface Notification {
  id: string;
  userId: string;
  type: "message" | "room_invite" | "mention" | "status_change";
  title: string;
  message: string;
  read: boolean;
  data?: Record<string, unknown>;
  createdAt: Date;
}

/* ============================================================================
   HOOK RETURN TYPES
   =========================================================================== */

export interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    username: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

export interface UseFormReturn<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  handleBlur: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  setFieldValue: (field: keyof T, value: unknown) => void;
  setFieldError: (field: keyof T, error: string) => void;
  setFieldTouched: (field: keyof T, touched: boolean) => void;
  resetForm: () => void;
}

export interface UseToastReturn {
  toast: (
    message: string,
    type: "success" | "error" | "warning" | "info",
  ) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  warning: (message: string) => void;
  info: (message: string) => void;
}

/* ============================================================================
   CONTEXT TYPES
   =========================================================================== */

export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface ToastContextType {
  toasts: Array<{ id: string } & ToastProps>;
  showToast: (toast: ToastProps) => string;
  dismissToast: (id: string) => void;
  clearAll: () => void;
}

export interface AuthContextType extends UseAuthReturn {
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}
