import React from 'react';
import { useForm, useRoom } from '../../hooks';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface JoinRoomFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const JoinRoomForm: React.FC<JoinRoomFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { joinRoom, isLoading, error } = useRoom();
  const { values, errors, handleChange, handleSubmit } = useForm(
    { roomId: '' },
    async (values) => {
      try {
        await joinRoom(values.roomId);
        onSuccess();
      } catch (err) {
        console.error('Failed to join room:', err);
      }
    },
    (values) => {
      const errors: Record<string, string> = {};
      if (!values.roomId?.trim()) errors.roomId = 'Room ID is required';
      return errors;
    }
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-red-400 text-sm">{error}</div>
      )}

      <div>
        <label className="block text-gray-300 text-sm font-medium mb-2">
          Room ID <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="roomId"
          value={values.roomId || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter room ID to join"
          autoFocus
          required
        />
        {errors.roomId && (
          <p className="text-red-400 text-xs mt-1">{errors.roomId}</p>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white rounded-md transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-md transition flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="small" />
              Joining...
            </>
          ) : (
            'Join'
          )}
        </button>
      </div>
    </form>
  );
};
