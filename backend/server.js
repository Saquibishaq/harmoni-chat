



// server.js
const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const socketHandler = require('./sockets/socketHandler');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require("./routes/aiRoutes.js");
``

dotenv.config();

connectDB();

const app = express();

// Be explicit about allowed origin in production; default to '*' for local dev.
const clientOrigin = process.env.CLIENT_ORIGIN || '*';
app.use(cors({ origin: clientOrigin, methods: ['GET', 'POST'] }));

app.use(express.json());
app.use('/api/auth', authRoutes);

const server = http.createServer(app);
console.log('HTTP server created.');

const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    methods: ['GET', 'POST'],
  },
});
console.log('Socket.IO server initialized.');

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  socketHandler(io, socket);
});
app.use("/api/ai", aiRoutes);
const PORT = process.env.PORT || 5003;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));






