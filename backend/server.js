const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');

const port = process.env.PORT || 5000;

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: '*', // In production, replace with your Vercel URL
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.use(cors({
  origin: '*', // In production, replace with your Vercel URL
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Make io accessible to controllers
app.set('socketio', io);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

const startServer = async () => {
  try {
    await connectDB();
    
    server.listen(port, () => console.log(`Server started on port ${port}`));
    
    // Socket.io Connection
    io.on('connection', (socket) => {
      console.log('New WS Connection...');

      socket.on('join', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined their private room`);
      });

      socket.on('disconnect', () => {
        console.log('User disconnected');
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();
