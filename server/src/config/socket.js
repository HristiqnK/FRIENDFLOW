let io;

export const initSocket = (socketServer) => {
  io = socketServer;

  io.on("connection", (socket) => {
    socket.on("join_event_room", ({ eventId }) => {
      if (eventId) socket.join(`event:${eventId}`);
    });

    socket.on("leave_event_room", ({ eventId }) => {
      if (eventId) socket.leave(`event:${eventId}`);
    });

    socket.on("join_user_room", ({ userId }) => {
      if (userId) socket.join(`user:${userId}`);
    });

    socket.on("leave_user_room", ({ userId }) => {
      if (userId) socket.leave(`user:${userId}`);
    });
  });

  return io;
};

export const getSocket = () => io;
