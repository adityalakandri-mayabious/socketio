import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieparser from "cookie-parser";

const app = express();
app.use(cors());
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});
app.get("/", (req, res) => {
  res.send("Hello world.");
});
const secretkey = "mysecretkey";
app.get("/login", (req, res) => {
  const token = jwt.sign({ _id: "gahf" }, secretkey);
  res
    .cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" })
    .json({
      message: "Login successful.",
    });
});

const user = false;
io.use((socket, next) => {
  cookieparser()(socket.request, socket.request.res, (err) => {
    if (err) return next(err);

    const token = socket.request.cookies.token;
    if (!token) return next(new Error("Authentication Error."));

    const decoded = jwt.verify(token, secretkey);
    next();
  });
});

io.on("connection", (socket) => {
  console.log("User connected", socket.id);
  // socket.emit('welcome',`welcome this is emit.`);
  // socket.broadcast.emit('welcome',`${socket.id} joined the server.`)

  socket.on("message", ({ message, room }) => {
    console.log("from server", { message, room });
    // socket.broadcast.emit('recieve-data',{message,room})
    socket.to(room).emit("recieve-message", message);
  });

  socket.on("join-room", (roomName) => {
    socket.join(roomName);
    console.log(`User joined the room ${roomName}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected.", socket.id);
  });
});

const port = 3005;
server.listen(port, () => {
  console.log(`Server is running at port:${port}.`);
});
