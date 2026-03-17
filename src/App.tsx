import "./App.css";
import { io, Socket } from "socket.io-client";
import { useState, useEffect, useRef } from "react";
import { User, Send, MessageCircleMore } from "lucide-react";

interface Message {
  id: string;
  username: string;
  message: string;
  room: string;
  timeStamp: Date;
}

interface TUser {
  id: string;
  username: string;
  room: string;
}

const App: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [username, setUsername] = useState<string>("");
  const [room, setRoom] = useState<string>("");
  const [isJoined, setIsJoined] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState<string>("");
  const [onlineUsers, setOnlineUsers] = useState<TUser[]>([]);

  function handleKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      joinRoom();
    }
  }

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io("http://localhost:3000");
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on("room-messages", (roomMessages: Message[]) => {
      setMessages(roomMessages);
    });

    socket.on("new-messages", (newMessage: Message) => {
      setMessages((prevMessages) => {
        if (!prevMessages.some((msg) => msg.id === newMessage.id)) {
          return [...prevMessages, newMessage];
        }
        return [...prevMessages, newMessage];
      });
    });

    socket.on("user-joined", ({ users, username, room }: {users: TUser[], room: string, username: string}) => {
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          id: Date.now().toString(),
          username: "System",
          message: `${username} joined the room`,
          room: room,
          timeStamp: new Date(),
        },
      ]);

      // About to get every user from the 2D array
      users.map((user) => {
        console.log(user);
      })
      
      setOnlineUsers((prevUsers) => [...prevUsers,]);
      // console.log(users);
    });

    socket.on("user-left", ({ username: leftUser }) => {
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          id: Date.now().toString(),
          username: "System",
          message: `${leftUser} left the room`,
          room: room,
          timeStamp: new Date(),
        },
      ]);
    });

    return () => {
      socket.off("room-messages");
      socket.off("new-messages");
      socket.off("user-joined");
      socket.off("user-left");
    };
  }, [socket, room]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const joinRoom = () => {
    if (username.trim() && room.trim() && socket) {
      socket.emit("Join-room", {
        username: username.trim(),
        room: room.trim(),
      });
      setIsJoined(true);
    }
  };

  const sendMessage = () => {
    if (currentMessage.trim() && socket) {
      socket.emit("send-message", { message: currentMessage.trim() });
      setCurrentMessage("");
    }
  };

  const formatTime = (timeStamp: Date) => {
    return new Date(timeStamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md">
          <h1 className="text-2xl font-bold text-white mb-6 text-center">
            Join Chat Room
          </h1>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyPress}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your username"
                required
              />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                Room Name
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                onKeyDown={handleKeyPress}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter room name"
                required
              />
            </div>
            <button
              onClick={joinRoom}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
            >
              Join Room
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-900 grid"
      style={{
        gridTemplateColumns: "18.75rem 1fr",
        gridTemplateRows: "5rem 1fr 5rem",
        height: "100vh",
      }}
    >
      {/* Header */}
      <header className="col-span-2 row-span-1 bg-gray-800 border-b border-gray-700 p-4 pr-18 flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <MessageCircleMore />
          <h1 className="text-xl font-bold text-white"># {room}</h1>
        </div>
        <div className="text-gray-300 text-lg text-blue-400 flex flex-row items-center gap-2">
          Welcome,{" "}
          <div className="rounded-full bg-blue-400 p-1">
            <User className="w-4 h-4" />
          </div>
          {username}
        </div>
      </header>

      {/* Sidebar */}
      <aside className="row-span-2 bg-gray-800 border-r border-gray-700 p-4 flex flex-col">
        <div>
          <h2 className="text-white font-medium mb-3">Room: {room}</h2>
        </div>
        <div>
          <h2 className="text-white font-medium mb-3">Users:</h2>
          {onlineUsers.map((user) => (
            <div key={user.id} className="flex items-center mb-2">
              <User className="w-4 h-4 mr-2" />
              <span className="text-gray-300 text-sm">{user.username}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Chat messages */}
      <main className="row-span-1 col-start-2 flex flex-col overflow-y-auto px-18 py-6 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.username === username ? "items-end" : "items-start"
            } py-4`}
          >
            <div
              className={`flex items-center ${
                msg.username === username ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`h-8 w-8 rounded-full flex justify-center items-center mx-2 ${
                  msg.username === "System"
                    ? "bg-purple-900"
                    : msg.username === username
                    ? "bg-blue-500"
                    : "bg-gray-600"
                }`}
              >
                <User className="w-4 h-4" />
              </div>
              <span
                className={`font-medium text-sm ${
                  msg.username === "System"
                    ? "text-green-500"
                    : msg.username === username
                    ? "text-blue-400"
                    : "text-green-400"
                }`}
              >
                {msg.username}
              </span>
              <span className="text-gray-500 text-xs mx-4">
                {formatTime(msg.timeStamp)}
              </span>
            </div>
            <div
              className={`text-gray-200 mt-4 mx-8 max-w-fit leading-7 px-3 py-1 rounded-es-xl rounded-se-xl ${
                msg.message.length > 50 ? "text-wrap" : ""
              } ${
                msg.username === "System"
                  ? "[background:linear-gradient(to_left,purple,indigo)]"
                  : msg.username === username
                  ? "bg-blue-600"
                  : "bg-gray-600"
              }`}
            >
              <p>{msg.message}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </main>

      {/* Footer / Input */}
      <footer className="col-start-2 row-start-3 bg-gray-800 border-t border-gray-700 p-4 flex items-center">
        <input
          type="text"
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Type your message..."
          autoFocus
        />
        <button
          onClick={sendMessage}
          className="ml-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition duration-200"
        >
          <Send />
        </button>
      </footer>
    </div>
  );
};

export default App;
