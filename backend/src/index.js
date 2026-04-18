const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.set('io', io);

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// Real-time: rider location broadcast
io.on('connection', (socket) => {
  socket.on('rider:location', (data) => {
    // data: { orderId, lat, lng }
    io.emit(`order:${data.orderId}:location`, data);
  });
});

app.get('/', (req, res) => res.send('FoodieApp API is running'));

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
