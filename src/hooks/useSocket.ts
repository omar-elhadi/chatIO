import { useState, useEffect, useCallback, useRef } from "react";
import { io, Socket } from "socket.io-client";

export type ConnectionState =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  connectionState: ConnectionState;
  error: string | null;
  userId: string | null;
  emit: (event: string, data?: any) => void;
  on: (event: string, callback: (...args: any[]) => void) => void;
  off: (event: string, callback?: (...args: any[]) => void) => void;
  connect: () => void;
  disconnect: () => void;
}

export const useSocket = (
  url: string = "http://localhost:3000",
): UseSocketReturn => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const reconnectAttempts = useRef<number>(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      const errorMsg = "No authentication token found";
      setError(errorMsg);
      setConnectionState("error");
      console.warn(errorMsg);
      return;
    }

    try {
      setConnectionState("connecting");
      const newSocket = io(url, {
        auth: {
          token,
        },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 10,
      });

      socketRef.current = newSocket;

      newSocket.on("connect", () => {
        setIsConnected(true);
        setConnectionState("connected");
        setError(null);
        reconnectAttempts.current = 0;
        console.log("Socket connected:", newSocket.id);
      });

      newSocket.on("connect_error", (err: any) => {
        const errorMsg = err?.message || "Connection error";
        setError(errorMsg);
        setConnectionState("error");
        reconnectAttempts.current += 1;
        console.error("Socket connection error:", err);
      });

      newSocket.on("disconnect", (reason: string) => {
        setIsConnected(false);
        setConnectionState(
          reason === "io server disconnect" ? "error" : "disconnected",
        );
        console.log("Socket disconnected:", reason);
      });

      newSocket.on("reconnect_attempt", () => {
        setConnectionState("connecting");
        console.log("Attempting to reconnect...");
      });

      newSocket.on("reconnect", () => {
        setIsConnected(true);
        setConnectionState("connected");
        setError(null);
        reconnectAttempts.current = 0;
        console.log("Socket reconnected");
      });

      newSocket.on("user-id", (uid: string) => {
        setUserId(uid);
        console.log("User ID set:", uid);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
        socketRef.current = null;
      };
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to initialize socket";
      setError(errorMsg);
      setConnectionState("error");
      console.error("Socket initialization error:", err);
    }
  }, [url]);

  const emit = useCallback(
    (event: string, data?: any) => {
      if (socketRef.current && isConnected) {
        socketRef.current.emit(event, data);
      } else {
        console.warn(`Cannot emit "${event}" - socket not connected`);
      }
    },
    [isConnected],
  );

  const on = useCallback(
    (event: string, callback: (...args: any[]) => void) => {
      if (socketRef.current) {
        socketRef.current.on(event, callback);
      }
    },
    [],
  );

  const off = useCallback(
    (event: string, callback?: (...args: any[]) => void) => {
      if (socketRef.current) {
        socketRef.current.off(event, callback);
      }
    },
    [],
  );

  const connect = useCallback(() => {
    if (socketRef.current && !isConnected) {
      socketRef.current.connect();
    }
  }, [isConnected]);

  const disconnect = useCallback(() => {
    if (socketRef.current && isConnected) {
      socketRef.current.disconnect();
    }
  }, [isConnected]);

  return {
    socket,
    isConnected,
    connectionState,
    error,
    userId,
    emit,
    on,
    off,
    connect,
    disconnect,
  };
};
