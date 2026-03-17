import "./App.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth, useSocket, useRoom, useNotifications } from "./hooks";
import {
  AppLayout,
  Header,
  Sidebar,
  MainContent,
  ChatArea,
  RoomHeader,
  Modal,
  LoadingSpinner,
  CreateRoomForm,
  JoinRoomForm,
  PrivateChatWindow,
  UserSearchInput,
} from "./components";

const LoginView: React.FC<{
  onLoginSuccess: () => void;
}> = ({ onLoginSuccess }) => {
  const { login, register, isLoading, error } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      if (isRegisterMode) {
        if (!email || !password || !username) {
          setFormError("All fields are required");
          return;
        }
        await register(email, password, username);
      } else {
        if (!email || !password) {
          setFormError("Email and password are required");
          return;
        }
        await login(email, password);
      }
      onLoginSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      setFormError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-white mb-6 text-center">
          {isRegisterMode ? "Create Account" : "Login"}
        </h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegisterMode && (
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter username"
              />
            </div>
          )}

          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter email"
            />
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter password"
            />
          </div>

          {(formError || error) && (
            <div className="text-red-400 text-sm">{formError || error}</div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-medium py-2 px-4 rounded-md transition duration-200"
          >
            {isLoading ? "Loading..." : isRegisterMode ? "Register" : "Login"}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setFormError("");
            }}
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            {isRegisterMode
              ? "Already have an account? Login"
              : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { user, isAuthenticated, logout, isLoading: authLoading } = useAuth();
  const { socket, isConnected } = useSocket();
  const { currentRoom, members, fetchRooms } = useRoom();
  const { unreadCount, fetchNotifications } = useNotifications();
  const { userId: privateUserId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
  const [showJoinRoomModal, setShowJoinRoomModal] = useState(false);
  const [showUserSearchModal, setShowUserSearchModal] = useState(false);
  const [selectedPrivateUser, setSelectedPrivateUser] = useState<{
    id: number;
    username: string;
    avatar?: string | null;
  } | null>(null);

  // Fetch rooms and notifications on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchRooms();
      fetchNotifications();
    }
  }, [isAuthenticated, fetchRooms, fetchNotifications]);

  // Auto-connect socket when authenticated
  useEffect(() => {
    if (isAuthenticated && socket && !isConnected) {
      socket.connect();
    }
  }, [isAuthenticated, socket, isConnected]);

  // Handle private user selection from URL params or modal
  useEffect(() => {
    if (privateUserId) {
      setSelectedPrivateUser({
        id: Number(privateUserId),
        username: privateUserId,
      });
    }
  }, [privateUserId]);

  const handleSelectPrivateUser = (userId: number, username: string, avatar?: string | null) => {
    setSelectedPrivateUser({ id: userId, username, avatar });
    setShowUserSearchModal(false);
    navigate(`/chat/private/${userId}`);
  };

  const handleBackToRooms = () => {
    setSelectedPrivateUser(null);
    navigate('/');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <LoadingSpinner size="large" message="Loading..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={() => {}} />;
  }

  // Render private chat if userId param exists
  if (privateUserId && selectedPrivateUser) {
    return (
      <>
        <AppLayout
          header={
            <Header
              unreadCount={unreadCount}
              onLogout={logout}
            />
          }
          sidebar={
            <Sidebar
              onCreateRoom={() => setShowCreateRoomModal(true)}
              onJoinRoom={() => setShowJoinRoomModal(true)}
            />
          }
          mainContent={
            <MainContent>
              <div className="flex flex-col h-full">
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                  <button
                    onClick={handleBackToRooms}
                    className="text-gray-400 hover:text-white text-sm flex items-center gap-2"
                  >
                    ← Back to Rooms
                  </button>
                </div>
                <PrivateChatWindow
                  recipientId={selectedPrivateUser.id}
                  recipientUsername={selectedPrivateUser.username}
                  recipientAvatar={selectedPrivateUser.avatar}
                />
              </div>
            </MainContent>
          }
        />

        <Modal
          isOpen={showCreateRoomModal}
          title="Create Room"
          onClose={() => setShowCreateRoomModal(false)}
        >
          <CreateRoomForm
            onSuccess={() => {
              setShowCreateRoomModal(false);
            }}
            onCancel={() => setShowCreateRoomModal(false)}
          />
        </Modal>

        <Modal
          isOpen={showJoinRoomModal}
          title="Join Room"
          onClose={() => setShowJoinRoomModal(false)}
        >
          <JoinRoomForm
            onSuccess={() => {
              setShowJoinRoomModal(false);
            }}
            onCancel={() => setShowJoinRoomModal(false)}
          />
        </Modal>
      </>
    );
  }

  return (
    <>
      <AppLayout
        header={
          <Header
            unreadCount={unreadCount}
            onLogout={logout}
          />
        }
        sidebar={
          <Sidebar
            onCreateRoom={() => setShowCreateRoomModal(true)}
            onJoinRoom={() => setShowJoinRoomModal(true)}
          />
        }
        mainContent={
          <MainContent>
            {currentRoom && (
              <>
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                  <RoomHeader roomName={currentRoom.name} memberCount={members.length} />
                  <button
                    onClick={() => setShowUserSearchModal(true)}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm transition"
                  >
                    DM
                  </button>
                </div>
                <ChatArea currentRoomId={currentRoom.id} />
              </>
            )}
            {!currentRoom && (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <p className="text-lg mb-4">Select a room to start chatting</p>
                  <button
                    onClick={() => setShowCreateRoomModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md mr-2"
                  >
                    Create Room
                  </button>
                  <button
                    onClick={() => setShowJoinRoomModal(true)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md"
                  >
                    Join Room
                  </button>
                </div>
              </div>
            )}
          </MainContent>
        }
      />

      <Modal
        isOpen={showProfileModal}
        title="Your Profile"
        onClose={() => setShowProfileModal(false)}
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-400">Username</p>
            <p className="text-white font-medium">{user?.username}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Email</p>
            <p className="text-white font-medium">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">Status</p>
            <p className="text-green-400 font-medium">
              {isConnected ? "Online" : "Offline"}
            </p>
          </div>
          <button
            onClick={() => setShowProfileModal(false)}
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition"
          >
            Close
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={showCreateRoomModal}
        title="Create Room"
        onClose={() => setShowCreateRoomModal(false)}
      >
        <CreateRoomForm
          onSuccess={() => {
            setShowCreateRoomModal(false);
          }}
          onCancel={() => setShowCreateRoomModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showJoinRoomModal}
        title="Join Room"
        onClose={() => setShowJoinRoomModal(false)}
      >
        <JoinRoomForm
          onSuccess={() => {
            setShowJoinRoomModal(false);
          }}
          onCancel={() => setShowJoinRoomModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showUserSearchModal}
        title="Start Direct Message"
        onClose={() => setShowUserSearchModal(false)}
      >
        <UserSearchInput onSelectUser={handleSelectPrivateUser} />
      </Modal>
    </>
  );
};

export default App;
