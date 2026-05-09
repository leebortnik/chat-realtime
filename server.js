const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();

const server = http.createServer(app);

const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// usuários online
let onlineUsers = 0;

// arquivos estáticos
app.use(express.static(path.join(__dirname, "public")));

// pasta do chat.js
app.use(
  "/services/chat",
  express.static(path.join(__dirname, "services/chat"))
);

// conexão socket
io.on("connection", (socket) => {

  console.log("Usuário conectado");

  // aumenta contador online
  onlineUsers++;

  // envia pra todos
  io.emit("onlineUsers", onlineUsers);

  // definir username
  socket.on("setUsername", (username) => {

    socket.username = username;

    io.emit("userJoined", username);

  });

  // mensagens
  socket.on("chatMessage", (data) => {

    io.emit("chatMessage", data);

  });

  // digitando
  socket.on("typing", (isTyping) => {

    socket.broadcast.emit("typing", {
      username: socket.username,
      isTyping,
    });

  });

  // desconectou
  socket.on("disconnect", () => {

    console.log(`${socket.username} saiu`);

    // diminui contador
    onlineUsers--;

    // evita negativo
    if (onlineUsers < 0) {
      onlineUsers = 0;
    }

    // atualiza online
    io.emit("onlineUsers", onlineUsers);

    // avisa saída
    io.emit("userLeft", socket.username);

  });

});

// iniciar servidor
server.listen(PORT, () => {

  console.log(`Servidor rodando em http://localhost:${PORT}`);

});