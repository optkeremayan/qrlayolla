const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 2e7 // 20 MB - büyük fotoğraf verileri için limiti artır
});

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

function getLocalIP() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

io.on('connection', (socket) => {
  socket.on('join', (sessionId) => {
    socket.join(sessionId);
  });

  socket.on('photo', ({ sessionId, dataUrl }, ack) => {
    socket.to(sessionId).emit('photo', dataUrl);
    if (typeof ack === 'function') ack({ ok: true });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Sunucu çalışıyor: http://${getLocalIP()}:${PORT}`);
  console.log(`Bilgisayarda açın: http://localhost:${PORT}`);
});
