/**
 * ChatPage Component
 * Main chat interface with 3-column layout
 * Integrated with Socket.IO for real-time messaging
 */

import React, { useState, useEffect, useCallback } from "react";
import { useAuth, useRoom, useMessages, useSocket } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import {
  AppLayout,
  LoadingSpinner,
  RoomList,
  MessageList,
  MessageInput,
  RoomHeader,
  RoomMemberList,
  TypingIndicator,
} from "../components";
import { CreateRoomModal } from "../components/modals/CreateRoomModal";
import { JoinRoomModal } from "../components/modals/JoinRoomModal";
import type { Room, Message, User } from "../types/pages";
import "./Pages.css";

interface ChatPageState {
  activeRoom: Room | null;
  rooms: Room[];
  messages: Message[];
  selectedMembers: any[];
  isLoading: boolean;
  error: string | null;
  isLoadingMessages: boolean;
  tab: "members" | "info";
  typingUsers: User[];
  onlineUsers: Set<string>;
  isConnectionBanner: boolean;
}

interface ModalStates {
  createRoom: boolean;
  joinRoom: boolean;
  userProfile: boolean;
}

export const ChatPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { currentRoom, rooms, members, fetchRooms, selectRoom } = useRoom();
  const {
    messages,
    error: messageError,
    fetchMessages,
    sendMessage,
  } = useMessages();
  const { socket, isConnected, connectionState, on, off } = useSocket();
  const toast = useToast();

  const [state, setState] = useState<ChatPageState>({
    activeRoom: currentRoom,
    rooms,
    messages,
    selectedMembers: members,
    isLoading: false,
    error: null,
    isLoadingMessages: false,
    tab: "members",
    typingUsers: [],
    onlineUsers: new Set(),
    isConnectionBanner: false,
  });

  const [modals, setModals] = useState<ModalStates>({
    createRoom: false,
    joinRoom: false,
    userProfile: false,
  });

  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Initialize: Fetch rooms on mount
  useEffect(() => {
    const initializeChat = async () => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await fetchRooms();
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to fetch rooms";
        setState((prev) => ({ ...prev, error: errorMsg }));
        toast.error(`Failed to load rooms: ${errorMsg}`);
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initializeChat();
  }, [fetchRooms, toast]);

  // Update state when hooks change
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      activeRoom: currentRoom,
      rooms,
      selectedMembers: members,
    }));
  }, [currentRoom, rooms, members]);

  // Load messages when room changes
  useEffect(() => {
    if (currentRoom) {
      const loadMessages = async () => {
        try {
          setState((prev) => ({ ...prev, isLoadingMessages: true }));
          await fetchMessages(currentRoom.id);
        } catch (err) {
          const errorMsg =
            err instanceof Error ? err.message : "Failed to load messages";
          setState((prev) => ({ ...prev, error: errorMsg }));
          toast.error(`Failed to load messages: ${errorMsg}`);
        } finally {
          setState((prev) => ({ ...prev, isLoadingMessages: false }));
        }
      };

      loadMessages();
    }
  }, [currentRoom, fetchMessages, toast]);

  // Socket.IO Event Listeners - Real-time Message Sync
  useEffect(() => {
    if (!socket) return;

    // Listen for new messages
    const handleNewMessage = (message: Message) => {
      if (message.roomId === state.activeRoom?.id) {
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, message],
        }));
      }
    };

    // Listen for edited messages
    const handleMessageEdited = (updated: Message) => {
      if (updated.roomId === state.activeRoom?.id) {
        setState((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === updated.id ? updated : m,
          ),
        }));
      }
    };

    // Listen for deleted messages
    const handleMessageDeleted = (messageId: string) => {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.filter((m) => m.id !== messageId),
      }));
    };

    on("new-message", handleNewMessage);
    on("message-edited", handleMessageEdited);
    on("message-deleted", handleMessageDeleted);

    return () => {
      off("new-message", () => {});
      off("message-edited", () => {});
      off("message-deleted", () => {});
    };
  }, [socket, state.activeRoom?.id, on, off]);

  // Socket.IO Event Listeners - Typing Indicators
  useEffect(() => {
    if (!socket) return;

    const typingTimeouts = new Map<string, NodeJS.Timeout>();

    const handleUserTyping = (data: {
      userId: string;
      userName: string;
      roomId: string;
    }) => {
      if (data.roomId === state.activeRoom?.id) {
        setState((prev) => {
          const typingUser = {
            id: data.userId,
            username: data.userName,
            email: "",
          };
          const newTypingUsers = prev.typingUsers.filter(
            (u) => u.id !== data.userId,
          );
          newTypingUsers.push(typingUser);

          // Clear existing timeout for this user
          if (typingTimeouts.has(data.userId)) {
            clearTimeout(typingTimeouts.get(data.userId)!);
          }

          // Set new timeout to remove typing indicator after 3 seconds
          const timeoutId = setTimeout(() => {
            setState((p) => ({
              ...p,
              typingUsers: p.typingUsers.filter((u) => u.id !== data.userId),
            }));
            typingTimeouts.delete(data.userId);
          }, 3000);
          typingTimeouts.set(data.userId, timeoutId);

          return {
            ...prev,
            typingUsers: newTypingUsers,
          };
        });
      }
    };

    const handleUserStoppedTyping = (data: {
      userId: string;
      roomId: string;
    }) => {
      if (data.roomId === state.activeRoom?.id) {
        if (typingTimeouts.has(data.userId)) {
          clearTimeout(typingTimeouts.get(data.userId)!);
          typingTimeouts.delete(data.userId);
        }
        setState((prev) => ({
          ...prev,
          typingUsers: prev.typingUsers.filter((u) => u.id !== data.userId),
        }));
      }
    };

    on("user-typing", handleUserTyping);
    on("user-stopped-typing", handleUserStoppedTyping);

    return () => {
      off("user-typing", () => {});
      off("user-stopped-typing", () => {});
      typingTimeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, [socket, state.activeRoom?.id, on, off]);

  // Socket.IO Event Listeners - Room Events
  useEffect(() => {
    if (!socket) return;

    const handleRoomCreated = (room: Room) => {
      setState((prev) => ({
        ...prev,
        rooms: [...prev.rooms, room],
      }));
      toast.success(`New room "${room.name}" created`);
    };

    const handleRoomUpdated = (room: Room) => {
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === room.id ? room : r)),
        activeRoom: prev.activeRoom?.id === room.id ? room : prev.activeRoom,
      }));
      toast.info(`Room "${room.name}" updated`);
    };

    const handleRoomDeleted = (roomId: string) => {
      setState((prev) => {
        const updatedRooms = prev.rooms.filter((r) => r.id !== roomId);
        const newActiveRoom =
          prev.activeRoom?.id === roomId ? null : prev.activeRoom;
        return {
          ...prev,
          rooms: updatedRooms,
          activeRoom: newActiveRoom,
        };
      });
      toast.info("A room was deleted");
    };

    on("room-created", handleRoomCreated);
    on("room-updated", handleRoomUpdated);
    on("room-deleted", handleRoomDeleted);

    return () => {
      off("room-created", () => {});
      off("room-updated", () => {});
      off("room-deleted", () => {});
    };
  }, [socket, on, off, toast]);

  // Socket.IO Event Listeners - User Presence
  useEffect(() => {
    if (!socket) return;

    const handleUserOnline = (userId: string) => {
      setState((prev) => ({
        ...prev,
        onlineUsers: new Set([...prev.onlineUsers, userId]),
      }));
    };

    const handleUserOffline = (userId: string) => {
      setState((prev) => {
        const updatedOnlineUsers = new Set(prev.onlineUsers);
        updatedOnlineUsers.delete(userId);
        return {
          ...prev,
          onlineUsers: updatedOnlineUsers,
        };
      });
    };

    const handleUsersOnline = (userIds: string[]) => {
      setState((prev) => ({
        ...prev,
        onlineUsers: new Set(userIds),
      }));
    };

    on("user-online", handleUserOnline);
    on("user-offline", handleUserOffline);
    on("users-online", handleUsersOnline);

    return () => {
      off("user-online", () => {});
      off("user-offline", () => {});
      off("users-online", () => {});
    };
  }, [socket, on, off]);

  // Socket.IO Event Listeners - Member Activity
  useEffect(() => {
    if (!socket || !state.activeRoom) return;

    const handleMemberJoined = (data: { roomId: string; user: User }) => {
      if (data.roomId === state.activeRoom?.id) {
        setState((prev) => ({
          ...prev,
          selectedMembers: [...prev.selectedMembers, data.user],
        }));
        toast.success(`${data.user.username} joined the room`);
      }
    };

    const handleMemberLeft = (data: { roomId: string; userId: string }) => {
      if (data.roomId === state.activeRoom?.id) {
        setState((prev) => ({
          ...prev,
          selectedMembers: prev.selectedMembers.filter(
            (m) => m.id !== data.userId,
          ),
        }));
        toast.info("A member left the room");
      }
    };

    on("member-joined", handleMemberJoined);
    on("member-left", handleMemberLeft);

    return () => {
      off("member-joined", () => {});
      off("member-left", () => {});
    };
  }, [socket, state.activeRoom, on, off, toast]);

  // Socket.IO Event Listeners - Notifications
  useEffect(() => {
    if (!socket) return;

    const handleNotification = (notification: {
      message: string;
      type?: string;
    }) => {
      toast.info(notification.message);
    };

    on("notification", handleNotification);

    return () => {
      off("notification", () => {});
    };
  }, [socket, on, off, toast]);

  // Socket.IO Event Listeners - Connection Status
  useEffect(() => {
    if (!socket) return;

    const handleConnectError = () => {
      setState((prev) => ({ ...prev, isConnectionBanner: true }));
      toast.error("Connection lost. Reconnecting...");
    };

    const handleConnected = () => {
      setState((prev) => ({ ...prev, isConnectionBanner: false }));
      toast.success("Reconnected!");
    };

    const handleDisconnect = () => {
      setState((prev) => ({ ...prev, isConnectionBanner: true }));
      toast.warning("Disconnected. Attempting to reconnect...");
    };

    on("connect_error", handleConnectError);
    on("connect", handleConnected);
    on("disconnect", handleDisconnect);

    return () => {
      off("connect_error", () => {});
      off("connect", () => {});
      off("disconnect", () => {});
    };
  }, [socket, on, off, toast]);

  // Update connection banner visibility based on connection state
  useEffect(() => {
    if (connectionState === "error" || connectionState === "disconnected") {
      setState((prev) => ({ ...prev, isConnectionBanner: true }));
    } else if (connectionState === "connected") {
      setState((prev) => ({ ...prev, isConnectionBanner: false }));
    }
  }, [connectionState]);

  const handleSelectRoom = useCallback(
    async (roomId: string) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        await selectRoom(roomId);
        toast.success("Room opened");
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to select room";
        setState((prev) => ({ ...prev, error: errorMsg }));
        toast.error(`Failed to open room: ${errorMsg}`);
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [selectRoom, toast],
  );

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!state.activeRoom) {
        toast.error("No room selected");
        return;
      }

      try {
        setIsSendingMessage(true);
        // Optimistic update - show message immediately
        const tempMessage: Message = {
          id: `temp-${Date.now()}`,
          roomId: state.activeRoom.id,
          userId: user?.id || "",
          content,
          createdAt: new Date().toISOString(),
        };
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, tempMessage],
        }));

        await sendMessage(state.activeRoom.id, content);
        toast.success("Message sent");
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to send message";
        toast.error(`Failed to send message: ${errorMsg}`);
        // Remove optimistic message on error
        setState((prev) => ({
          ...prev,
          messages: prev.messages.filter((m) => !m.id.startsWith("temp-")),
        }));
      } finally {
        setIsSendingMessage(false);
      }
    },
    [state.activeRoom, sendMessage, toast, user?.id],
  );

  const handleRetry = useCallback(() => {
    if (state.error) {
      setState((prev) => ({ ...prev, error: null }));
      if (state.activeRoom) {
        handleSelectRoom(state.activeRoom.id);
      } else {
        fetchRooms();
      }
    }
  }, [state.error, state.activeRoom, handleSelectRoom, fetchRooms]);

  const toggleModal = (modalName: keyof ModalStates) => {
    setModals((prev) => ({
      ...prev,
      [modalName]: !prev[modalName],
    }));
  };

  const handleCreateRoomSuccess = (newRoom: Room) => {
    setState((prev) => ({
      ...prev,
      rooms: [...prev.rooms, newRoom],
    }));
    toggleModal("createRoom");
    toast.success("Room created successfully!");
  };

  return (
    <div className="page page--chat">
      {!user ? (
        <div className="login-required">
          <p>Please log in to access the chat</p>
        </div>
      ) : (
        <>
          {/* Connection Status Banner */}
          {state.isConnectionBanner && (
            <div className="connection-status-banner">
              <div className="connection-status">
                <div className="spinner-dot"></div>
                <span>
                  {connectionState === "error"
                    ? "Connection error. Reconnecting..."
                    : "Reconnecting..."}
                </span>
              </div>
            </div>
          )}

          <AppLayout
            header={
              <div className="chat-header">
                <h1>Chat App</h1>
                <div className="header-right">
                  <div
                    className={`connection-indicator ${
                      isConnected ? "connected" : "disconnected"
                    }`}
                  >
                    <span
                      className={`status-dot ${
                        isConnected ? "online" : "offline"
                      }`}
                    ></span>
                    {isConnected ? "Online" : "Offline"}
                  </div>
                  <button className="header-logout" onClick={logout}>
                    Logout
                  </button>
                </div>
              </div>
            }
            sidebar={
              <div className="chat-sidebar">
                <div className="sidebar-header">
                  <h2>Rooms</h2>
                  <div className="sidebar-actions">
                    <button
                      className="btn btn--sm"
                      onClick={() => toggleModal("createRoom")}
                      title="Create a new room"
                    >
                      ➕ Create
                    </button>
                    <button
                      className="btn btn--sm"
                      onClick={() => toggleModal("joinRoom")}
                      title="Join an existing room"
                    >
                      👋 Join
                    </button>
                  </div>
                </div>

                {state.isLoading ? (
                  <div className="sidebar-loading">
                    <LoadingSpinner />
                  </div>
                ) : state.error ? (
                  <div className="sidebar-error">
                    <p>{state.error}</p>
                    <button
                      className="btn btn--secondary"
                      onClick={handleRetry}
                    >
                      Retry
                    </button>
                  </div>
                ) : state.rooms.length === 0 ? (
                  <div className="sidebar-empty">
                    <p>No rooms yet</p>
                    <button
                      className="btn"
                      onClick={() => toggleModal("createRoom")}
                    >
                      Create your first room
                    </button>
                  </div>
                ) : (
                  <RoomList
                    rooms={state.rooms}
                    activeRoomId={state.activeRoom?.id}
                  />
                )}
              </div>
            }
            mainContent={
              <div className="chat-main">
                {!state.activeRoom ? (
                  <div className="chat-empty">
                    <h2>Select a room to start chatting</h2>
                    <p>
                      Choose a room from the sidebar or create a new one to
                      begin
                    </p>
                  </div>
                ) : (
                  <>
                    <RoomHeader
                      roomName={state.activeRoom.name}
                      description={state.activeRoom.description ?? ""}
                      memberCount={state.selectedMembers.length}
                    />

                    {state.isLoadingMessages ? (
                      <div className="messages-loading">
                        <LoadingSpinner />
                      </div>
                    ) : messageError ? (
                      <div className="messages-error">
                        <p>{messageError}</p>
                        <button className="btn" onClick={handleRetry}>
                          Retry
                        </button>
                      </div>
                    ) : (
                      <MessageList
                        messages={messages}
                        roomId={state.activeRoom.id}
                      />
                    )}

                    {/* Typing Indicator */}
                    {state.typingUsers.length > 0 && (
                      <TypingIndicator typingUsers={state.typingUsers} />
                    )}

                    <MessageInput
                      onSend={handleSendMessage}
                      disabled={isSendingMessage}
                      roomId={state.activeRoom.id}
                    />

                    {state.activeRoom && (
                      <div className="chat-right-panel">
                        <div className="panel-tabs">
                          <button
                            className={`panel-tab ${state.tab === "members" ? "active" : ""}`}
                            onClick={() =>
                              setState((prev) => ({ ...prev, tab: "members" }))
                            }
                          >
                            Members ({state.selectedMembers.length})
                          </button>
                          <button
                            className={`panel-tab ${state.tab === "info" ? "active" : ""}`}
                            onClick={() =>
                              setState((prev) => ({ ...prev, tab: "info" }))
                            }
                          >
                            Info
                          </button>
                        </div>

                        {state.tab === "members" ? (
                          <RoomMemberList members={state.selectedMembers} />
                        ) : (
                          <div className="room-info">
                            <h3>{state.activeRoom.name}</h3>
                            {state.activeRoom.description && (
                              <p className="room-description">
                                {state.activeRoom.description}
                              </p>
                            )}
                            <div className="room-details">
                              <p>
                                <strong>Created:</strong>{" "}
                                {new Date(
                                  state.activeRoom.createdAt,
                                ).toLocaleDateString()}
                              </p>
                              <p>
                                <strong>Members:</strong>{" "}
                                {state.selectedMembers.length}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            }
          />

          {/* Modals */}
          <CreateRoomModal
            isOpen={modals.createRoom}
            onClose={() => toggleModal("createRoom")}
            onSuccess={handleCreateRoomSuccess}
          />

          <JoinRoomModal
            isOpen={modals.joinRoom}
            onClose={() => toggleModal("joinRoom")}
            onSuccess={(room) => {
              toggleModal("joinRoom");
              handleSelectRoom(room.id);
              toast.success("Joined room successfully!");
            }}
          />
        </>
      )}
    </div>
  );
};
