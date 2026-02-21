import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import http from 'http'
import { Server } from 'socket.io'
import { connectDatabase } from './lib/db.js';
import userRouter from './routes/userRoutes.js';
import messageRouter from './routes/messageRoutes.js';


// setup the enviroment variable
// dotenv.config();

// Connect to Mongodb Database
connectDatabase();

const corsOptions = {
    origin: process.env.FRONTEND_URL,
    methods: 'GET,POST,PUT,DELETE',
    credentials: true
}

// Create Express app and Http Server
const app = express();
const server = http.createServer(app);



// ---------------- Initialize socket.io server ----------------------
export const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL
    }
})


// Store online users
export const userSocketMap = {}; // {userId:socketId}

// socket.io connection handler
io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log('user connected', userId);

    if (userId) userSocketMap[userId] = socket.id;

    // Emit online users to all connected client
    io.emit("getOnlineUsers", Object.keys(userSocketMap))

    socket.on("disconnect", () => {
        console.log("User Disconnected", userId);
        delete userSocketMap[userId];

        io.emit("getOnlineUsers", Object.keys(userSocketMap))
    })

})


// Middleware setup
app.use(express.json({ limit: "4mb" }));
app.use(cors(corsOptions));


// Route setup
app.use("/api/status", (req, res) => res.send("Server is Live"));
app.use('/api/auth', userRouter);
app.use('/api/messages', messageRouter);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server is listening at port no ${PORT}`);
})
