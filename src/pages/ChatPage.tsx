/**
 * ChatPage Component
 * Main chat interface with 3-column layout
 */

import React, { useState, useEffect, useCallback } from "react";
import { useAuth, useRoom, useMessages } from "../hooks";
import { useToast } from "../components/common/ToastContext";
import {
  AppLayout,
  LoadingSpinner,
  RoomList,
  MessageList,
  MessageInput,
  RoomHeader,
  RoomMemberList,
} from "../components";
import { CreateRoomModal } from "../components/modals/CreateRoomModal";
import { JoinRoomModal } from "../components/modals/JoinRoomModal";
import type { Room, Message } from "../types/pages";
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
        await sendMessage(state.activeRoom.id, content);
        toast.success("Message sent");
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to send message";
        toast.error(`Failed to send message: ${errorMsg}`);
      } finally {
        setIsSendingMessage(false);
      }
    },
    [state.activeRoom, sendMessage, toast],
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
          <AppLayout
            header={
              <div className="chat-header">
                <h1>Chat App</h1>
                <button className="header-logout" onClick={logout}>
                  Logout
                </button>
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

                    <MessageInput
                      onSend={handleSendMessage}
                      disabled={isSendingMessage}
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
