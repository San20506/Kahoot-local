require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { setupGameSocket } = require('./sockets/gameSocket');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Import routes
const quizRoutes = require('./features/quiz/quiz.routes');
const gameRoutes = require('./features/game/game.routes');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
    },
    pingTimeout: parseInt(process.env.SOCKET_PING_TIMEOUT) || 60000,
    pingInterval: parseInt(process.env.SOCKET_PING_INTERVAL) || 25000,
    transports: ['websocket', 'polling']
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging in development
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// API version endpoint
app.get('/api/version', (req, res) => {
    res.json({
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

// API Routes
app.use('/api/quizzes', quizRoutes);
app.use('/api/games', gameRoutes);

// Setup Socket.io game handlers
setupGameSocket(io);

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════════════════╗
  ║   Kahoot Clone Server                         ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}                    ║
  ║   Server running on port ${PORT}               ║
  ║   API: http://localhost:${PORT}/api            ║
  ║   Socket.io: ws://localhost:${PORT}/game       ║
  ╚═══════════════════════════════════════════════╝
  `);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        require('mongoose').connection.close(false, () => {
            console.log('MongoDB connection closed');
            process.exit(0);
        });
    });
});

module.exports = { app, server, io };
