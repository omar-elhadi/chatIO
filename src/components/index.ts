/**
 * Central Exports for All Components
 * Organized by category for easy discovery and usage
 */

/* ============================================================================
   COMMON/UI COMPONENTS
   =========================================================================== */
export { Button } from "./common/Button";
export { Input } from "./common/Input";
export { Toast, type ToastInternalProps } from "./common/Toast";
export { ToastProvider, ToastContext, useToast } from "./common/ToastContext";
export { LoadingSpinner } from "./ui/LoadingSpinner";
export { Modal } from "./ui/Modal";
export {
  ErrorMessage,
  InlineError,
  FieldError,
  ConnectionError,
} from "./ui/ErrorMessage";
export { ConfirmDialog } from "./ui/ConfirmDialog";
export { Badge } from "./ui/Badge";
export { TypingIndicator } from "./ui/TypingIndicator";
export {
  SkeletonLoader,
  RoomListSkeleton,
  MessageListSkeleton,
  MemberListSkeleton,
} from "./ui/SkeletonLoader";
export {
  EmptyState,
  NoRoomsEmptyState,
  NoMessagesEmptyState,
  NoMembersEmptyState,
  NoSearchResultsEmptyState,
  ErrorEmptyState,
} from "./ui/EmptyState";

/* ============================================================================
   FORM COMPONENTS
   =========================================================================== */
export { LoginForm } from "./forms/LoginForm";
export { SignUpForm } from "./forms/SignUpForm";

/* ============================================================================
   LAYOUT COMPONENTS
   =========================================================================== */
export { AppLayout } from "./layout/AppLayout";
export { Header } from "./layout/Header";
export { Sidebar } from "./layout/Sidebar";
export { MainContent } from "./layout/MainContent";

/* ============================================================================
   ROOM COMPONENTS
   =========================================================================== */
export { RoomList } from "./rooms/RoomList";
export { RoomItem } from "./rooms/RoomItem";
export { RoomHeader } from "./rooms/RoomHeader";
export { RoomMemberList } from "./rooms/RoomMemberList";
export { CreateRoomForm } from "./rooms/CreateRoomForm";
export { JoinRoomForm } from "./rooms/JoinRoomForm";

/* ============================================================================
   MESSAGE COMPONENTS
   =========================================================================== */
export { ChatArea } from "./messages/ChatArea";
export { MessageList } from "./messages/MessageList";
export { MessageItem } from "./messages/MessageItem";
export { MessageInput } from "./messages/MessageInput";
export { MessageActions } from "./messages/MessageActions";
export { PrivateChatWindow } from "./messages/PrivateChatWindow";
export { PrivateMessageList } from "./messages/PrivateMessageList";
export { PrivateMessageInput } from "./messages/PrivateMessageInput";
export { UserSearchInput } from "./messages/UserSearchInput";

/* ============================================================================
   MODAL COMPONENTS
   =========================================================================== */
export { CreateRoomModal } from "./modals/CreateRoomModal";
export { JoinRoomModal } from "./modals/JoinRoomModal";
export { UserProfileModal } from "./modals/UserProfileModal";

/* ============================================================================
   USER COMPONENTS
   =========================================================================== */
export { UserProfile } from "./user/UserProfile";
export { UserAvatar } from "./user/UserAvatar";
export { UserMenu } from "./user/UserMenu";

/* ============================================================================
   STYLES & THEME
   =========================================================================== */
export { theme } from "../styles/theme";
export type {
  Theme,
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadow,
  Transition,
  ZIndex,
} from "../styles/theme";

/* ============================================================================
   COMPONENT TYPES
   =========================================================================== */
export * from "../types/components";
