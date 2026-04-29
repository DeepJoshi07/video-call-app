const {Server} = require('socket.io')

const io = new Server(8000,{
    cors:true
});

const emailToSocketIdMap = new Map();
const socketIdToEmailMap = new Map();

io.on("connection",(socket) =>{
    console.log("Socket connected",socket.id)
    socket.on("join_room",(data) =>{
        
        const {email,roomNumber} = data;

        emailToSocketIdMap.set(email,socket.id);
        socketIdToEmailMap.set(socket.id,email);

        io.to(roomNumber).emit("user_joined", {email, id:socket.id});
        socket.join(roomNumber);

        io.to(socket.id).emit("joined_room",data);
    })
})