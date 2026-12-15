const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
;

// Entrega os arquivos da pasta 'public' para o navegador
app.use(express.static(path.join(__dirname, 'site')));

// Escuta quando um usuário se conecta
io.on('connection', (socket) => {
  console.log('Novo dispositivo conectado:', socket.id);

  // 1. Escuta troca de mensagens de texto
  socket.on('mensagem', (texto) => {
    io.emit('mensagem', { id: socket.id, texto: texto });
  });

  // 2. Escuta troca de dados estruturados (ex: coordenadas, status, placar)
  socket.on('dados', (pacote) => {
    // Repassa para todos, exceto para quem enviou
    socket.broadcast.emit('dados', pacote);
  });

  socket.on('disconnect', () => {
    console.log('Dispositivo desconectado:', socket.id);
  });
});

// Usa a porta fornecida pela hospedagem na nuvem ou 3000 localmente
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
