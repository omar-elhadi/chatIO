import React, { useState } from 'react';
import { useUserSearch } from '../../hooks';

interface UserSearchInputProps {
  onSelectUser: (userId: number, username: string, avatar?: string | null) => void;
}

export const UserSearchInput: React.FC<UserSearchInputProps> = ({ onSelectUser }) => {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const { results, isSearching, error, searchUsers, clearResults } = useUserSearch();

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowResults(true);

    if (value.trim().length > 0) {
      searchUsers(value).catch((err) => {
        console.error('Search error:', err);
      });
    } else {
      clearResults();
    }
  };

  const handleSelectUser = (userId: number, username: string, avatar?: string | null) => {
    onSelectUser(userId, username, avatar);
    setQuery('');
    setShowResults(false);
    clearResults();
  };

  const handleBlur = () => {
    // Delay closing to allow click on results
    setTimeout(() => {
      setShowResults(false);
    }, 200);
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => setShowResults(true)}
        onBlur={handleBlur}
        placeholder="Search users..."
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Search Results Dropdown */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
          {isSearching && (
            <div className="px-4 py-3 text-gray-500 text-sm">Searching...</div>
          )}

          {error && (
            <div className="px-4 py-3 text-red-500 text-sm">{error}</div>
          )}

          {!isSearching && !error && results.length === 0 && query.trim().length > 0 && (
            <div className="px-4 py-3 text-gray-500 text-sm">No users found</div>
          )}

          {!isSearching && results.length > 0 && (
            <ul className="divide-y divide-gray-200">
              {results.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => handleSelectUser(user.id, user.username, user.avatar)}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 transition flex items-center gap-3"
                  >
                    {user.avatar && (
                      <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">
                        {user.username}
                      </p>
                      <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
