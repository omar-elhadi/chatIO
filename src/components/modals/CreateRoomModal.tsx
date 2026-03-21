/**
 * CreateRoomModal Component
 * Modal for creating a new room
 */

import React, { useState } from "react";
import { useRoom } from "../../hooks";
import { useToast } from "../common/ToastContext";
import { Modal, LoadingSpinner } from "../index";
import type { CreateRoomModalProps } from "../../types/pages";

interface FormData {
  name: string;
  description: string;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { createRoom, isLoading } = useRoom();
  const toast = useToast();

  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSaving, setIsSaving] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Room name is required";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Room name must be at least 3 characters";
    }

    if (formData.description.length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      setIsSaving(true);

      const newRoom = await createRoom(
        formData.name,
        formData.description || undefined,
      );

      if (newRoom) {
        toast.success("Room created successfully!");
        onSuccess?.(newRoom);

        // Reset form
        setFormData({ name: "", description: "" });
        setErrors({});
        onClose();
      } else {
        throw new Error("Failed to create room");
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to create room";
      setErrors({ name: errorMsg });
      toast.error(`Failed to create room: ${errorMsg}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (!isSaving && !isLoading) {
      setFormData({ name: "", description: "" });
      setErrors({});
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New Room"
      size="md"
    >
      {isSaving || isLoading ? (
        <div className="modal-loading">
          <LoadingSpinner />
          <p>Creating room...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          {/* Room Name */}
          <div className="form__field">
            <label htmlFor="room-name" className="form__label">
              Room Name <span className="required">*</span>
            </label>
            <input
              id="room-name"
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, name: e.target.value }));
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: "" }));
                }
              }}
              placeholder="Enter room name"
              className={`form__input ${errors.name ? "error" : ""}`}
              disabled={isSaving}
              maxLength={100}
            />
            {errors.name && <p className="form__error">{errors.name}</p>}
          </div>

          {/* Room Description */}
          <div className="form__field">
            <label htmlFor="room-description" className="form__label">
              Description
            </label>
            <textarea
              id="room-description"
              value={formData.description}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }));
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: "" }));
                }
              }}
              placeholder="Enter room description (optional)"
              className={`form__textarea ${errors.description ? "error" : ""}`}
              disabled={isSaving}
              maxLength={500}
              rows={4}
            />
            <p className="form__hint">
              {formData.description.length}/500 characters
            </p>
            {errors.description && (
              <p className="form__error">{errors.description}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSaving}
            >
              {isSaving ? "Creating..." : "Create Room"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
