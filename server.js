const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static('public'));

let documentContent = '';  // Shared document state
let userCount = 0;

io.on('connection', (socket) => {
  userCount++;
  io.emit('user-count', userCount);
  console.log('User connected');
  
  // Send current document to new user
  socket.emit('document-update', documentContent);
  
  socket.on('content-change', (delta) => {
    documentContent = delta;  // Update shared content
    socket.broadcast.emit('document-update', documentContent);  // Send to all others
  });
  
  socket.on('disconnect', () => {
    userCount--;
    io.emit('user-count', userCount);
    console.log('User disconnected');
  });
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});



