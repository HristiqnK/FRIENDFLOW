import { io } from "socket.io-client";

let socket;

export default function useSocket() {
  const connect = () => {
    if (!socket) {
      socket = io(import.meta.env.VITE_SOCKET_URL, { transports: ["websocket"] });
    }
    return socket;
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  };

  return { connect, disconnect };
}
