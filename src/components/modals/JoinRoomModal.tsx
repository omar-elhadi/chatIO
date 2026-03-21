/**
 * JoinRoomModal Component
 * Modal for joining an existing room
 */

import React, { useState, useEffect } from "react";
import { useRoom } from "../../hooks";
import { useToast } from "../common/ToastContext";
import { Modal, LoadingSpinner } from "../index";
import type { JoinRoomModalProps, Room } from "../../types/pages";

export const JoinRoomModal: React.FC<JoinRoomModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { rooms, fetchRooms, joinRoom, isLoading } = useRoom();
  const toast = useToast();

  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadRooms();
    }
  }, [isOpen]);

  const loadRooms = async () => {
    try {
      setError(null);
      await fetchRooms();
      setAvailableRooms(rooms);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to load rooms";
      setError(errorMsg);
      toast.error(`Failed to load rooms: ${errorMsg}`);
    }
  };

  const handleJoin = async () => {
    if (!selectedRoomId) {
      toast.error("Please select a room");
      return;
    }

    try {
      setIsJoining(true);
      setError(null);

      const selectedRoom = availableRooms.find((r) => r.id === selectedRoomId);
      if (!selectedRoom) {
        throw new Error("Room not found");
      }

      await joinRoom(selectedRoomId);

      toast.success("Joined room successfully!");
      onSuccess?.(selectedRoom);

      // Reset and close
      setSelectedRoomId(null);
      setAvailableRooms([]);
      onClose();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to join room";
      setError(errorMsg);
      toast.error(`Failed to join room: ${errorMsg}`);
    } finally {
      setIsJoining(false);
    }
  };

  const handleClose = () => {
    if (!isJoining && !isLoading) {
      setSelectedRoomId(null);
      setError(null);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Join a Room" size="md">
      {isLoading ? (
        <div className="modal-loading">
          <LoadingSpinner />
          <p>Loading rooms...</p>
        </div>
      ) : error ? (
        <div className="modal-error">
          <p className="error-message">{error}</p>
          <button className="btn btn--secondary" onClick={loadRooms}>
            Retry
          </button>
        </div>
      ) : availableRooms.length === 0 ? (
        <div className="modal-empty">
          <p>No rooms available to join</p>
          <button className="btn btn--secondary" onClick={handleClose}>
            Close
          </button>
        </div>
      ) : (
        <div className="modal-content">
          {/* Room List */}
          <div className="rooms-list">
            <p className="rooms-list-label">
              Select a room to join ({availableRooms.length} available)
            </p>

            <div className="rooms-options">
              {availableRooms.map((room) => (
                <div
                  key={room.id}
                  className={`room-option ${selectedRoomId === room.id ? "selected" : ""}`}
                  onClick={() => setSelectedRoomId(room.id)}
                  role="checkbox"
                  aria-checked={selectedRoomId === room.id}
                  tabIndex={0}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setSelectedRoomId(room.id);
                    }
                  }}
                >
                  <input
                    type="radio"
                    name="room"
                    value={room.id}
                    checked={selectedRoomId === room.id}
                    onChange={() => setSelectedRoomId(room.id)}
                    disabled={isJoining}
                  />
                  <div className="room-info">
                    <h4 className="room-name">{room.name}</h4>
                    {room.description && (
                      <p className="room-description">{room.description}</p>
                    )}
                    <span className="room-date">
                      Created {new Date(room.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleClose}
              disabled={isJoining}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={handleJoin}
              disabled={!selectedRoomId || isJoining}
            >
              {isJoining ? "Joining..." : "Join Room"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
