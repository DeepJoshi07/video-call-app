const { Server } = require("socket.io");

const io = new Server(8000, { cors: true });

io.on("connection", (socket) => {
  socket.on("join_room", ({ email, roomNumber }) => {
    socket.join(roomNumber);
    socket.to(roomNumber).emit("user_joined", { email, id: socket.id });
    socket.emit("joined_room", { email, roomNumber });
  });

  socket.on("user_call", ({ to, offer }) =>
    socket.to(to).emit("incomming_call", { from: socket.id, offer }),
  );
  socket.on("call_accepted", ({ to, ans }) =>
    socket.to(to).emit("call_accepted", { from: socket.id, ans }),
  );
  socket.on("ice_candidate", ({ to, candidate }) =>
    socket.to(to).emit("ice_candidate", { from: socket.id, candidate }),
  );
});
