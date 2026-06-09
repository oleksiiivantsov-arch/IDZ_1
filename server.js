// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Роздаємо статичні файли (фронтенд) з папки 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Логіка WebSockets
io.on('connection', (socket) => {
    console.log(`Користувач підключився: ${socket.id}`);

    // Слухаємо подію малювання від клієнта
    socket.on('drawing', (data) => {
        // Надсилаємо дані всім ІНШИМ підключеним користувачам
        socket.broadcast.emit('drawing', data);
    });

    socket.on('disconnect', () => {
        console.log(`Користувач відключився: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});