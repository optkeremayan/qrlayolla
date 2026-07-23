const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

// Bilgisayarın yerel ağ IP adresini bulur (QR kodun içine yazılacak)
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

app.get('/api/host', (req, res) => {
  res.json({ ip: getLocalIP(), port: PORT });
});

io.on('connection', (socket) => {
  // Hem bilgisayar hem telefon aynı "oturum" (session) odasına katılır
  socket.on('join', (sessionId) => {
    socket.join(sessionId);
  });

  // Telefon fotoğrafı gönderdiğinde, aynı odadaki bilgisayara iletilir
  socket.on('photo', ({ sessionId, dataUrl }) => {
    socket.to(sessionId).emit('photo', dataUrl);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Sunucu çalışıyor: http://${getLocalIP()}:${PORT}`);
  console.log(`Bilgisayarda açın: http://localhost:${PORT}`);
});
