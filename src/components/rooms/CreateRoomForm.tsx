import React from 'react';
import { useForm, useRoom } from '../../hooks';
import { LoadingSpinner } from '../ui/LoadingSpinner';

interface CreateRoomFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const CreateRoomForm: React.FC<CreateRoomFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { createRoom, isLoading, error } = useRoom();
  const { values, errors, handleChange, handleSubmit } = useForm(
    { name: '', description: '' },
    async (values) => {
      try {
        const result = await createRoom(values.name, values.description || undefined);
        if (result) {
          onSuccess();
        }
      } catch (err) {
        console.error('Failed to create room:', err);
      }
    },
    (values) => {
      const errors: Record<string, string> = {};
      if (!values.name?.trim()) errors.name = 'Room name is required';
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
          Room Name <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={values.name || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter room name"
          autoFocus
          required
        />
        {errors.name && (
          <p className="text-red-400 text-xs mt-1">{errors.name}</p>
        )}
      </div>

      <div>
        <label className="block text-gray-300 text-sm font-medium mb-2">
          Description (optional)
        </label>
        <textarea
          name="description"
          value={values.description || ''}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Room description"
          rows={3}
        />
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
          className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-md transition flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner size="small" />
              Creating...
            </>
          ) : (
            'Create'
          )}
        </button>
      </div>
    </form>
  );
};
