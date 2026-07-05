const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const db = require('./config/db');

// Middlewares
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');
const livestreamRoutes = require('./routes/livestream.routes');


const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy (Nginx, Render, Heroku, Cloudflare, etc.)
app.set('trust proxy', 1);

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// Request Limiters
// 1. Strict Limiter for Authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many login or registration attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// 2. General Limiter for API endpoints to prevent simple DDOS
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // limit each IP to 500 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Parsers & Loggers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Mount API Routes (apply general limiter globally to API endpoints)
app.use('/api/', generalLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/livestreams', livestreamRoutes);


// Serve Static Frontend Assets in Production
if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  const clientBuildPath = path.join(__dirname, '../../client/build');
  app.use(express.static(clientBuildPath));
  
  // Wildcard client routes handler (except for /api endpoints which are handled above)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
} else {
  // Base Route for Development API test
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Welcome to the YourFits Clothing E-Commerce API!',
      version: '1.0.0',
      status: 'Operational'
    });
  });
}

// 404 Route handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global Error Handler
app.use(errorHandler);

// Boot server
const server = app.listen(PORT, () => {
  console.log(`YourFits Server successfully started on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});

// Socket.io Setup for Live Shopping Real-Time Features
const socketIo = require('socket.io');
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const LivestreamModel = require('./models/livestream.model');

// Track active users per stream: streamId -> Set of socket.ids
const activeStreamUsers = new Map();

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  let currentRoom = null;
  let currentUserId = null;
  let currentUserName = null;

  // Join stream room
  socket.on('join_stream', ({ streamId, userId, userName }) => {
    currentRoom = `stream:${streamId}`;
    currentUserId = userId;
    currentUserName = userName || 'Guest';

    socket.join(currentRoom);
    console.log(`User ${currentUserName} (${socket.id}) joined ${currentRoom}`);

    // Update active user tracking
    if (!activeStreamUsers.has(streamId)) {
      activeStreamUsers.set(streamId, new Set());
    }
    activeStreamUsers.get(streamId).add(socket.id);

    // Broadcast viewer count
    const viewerCount = activeStreamUsers.get(streamId).size;
    io.to(currentRoom).emit('viewer_count_update', { viewerCount });

    // Broadcast system message
    io.to(currentRoom).emit('new_message', {
      id: `sys-${Date.now()}`,
      user_id: 0,
      user_name: 'System',
      message: `${currentUserName} joined the live stream.`,
      created_at: new Date(),
      isSystem: true
    });
  });

  // Handle messages
  socket.on('send_message', async ({ streamId, userId, userName, message }) => {
    try {
      if (userId && userId > 0) {
        await LivestreamModel.addMessage(streamId, userId, userName, message);
      }
      
      io.to(currentRoom).emit('new_message', {
        id: Date.now(),
        user_id: userId,
        user_name: userName,
        message,
        created_at: new Date()
      });
    } catch (error) {
      console.error('Error saving live message:', error.message);
    }
  });

  // Handle product pin
  socket.on('pin_product', ({ streamId, product }) => {
    console.log(`Pin product event received: Product ID ${product ? product.id : 'unpin'} in Stream ${streamId}`);
    io.to(`stream:${streamId}`).emit('product_pinned', { product });
  });

  // Handle reactions
  socket.on('send_reaction', ({ streamId, type }) => {
    io.to(`stream:${streamId}`).emit('new_reaction', { type });
  });

  // Handle status update
  socket.on('stream_status_change', ({ streamId, status }) => {
    io.to(`stream:${streamId}`).emit('status_updated', { status });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
    if (currentRoom) {
      const streamId = currentRoom.replace('stream:', '');
      if (activeStreamUsers.has(streamId)) {
        activeStreamUsers.get(streamId).delete(socket.id);
        const viewerCount = activeStreamUsers.get(streamId).size;
        io.to(currentRoom).emit('viewer_count_update', { viewerCount });
      }
    }
  });
});


// Graceful Shutdown Handler
const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  
  server.close(() => {
    console.log('HTTP Server closed.');
  });
  
  try {
    await db.end();
    console.log('Database connection pool closed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error closing database pool:', err.message);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
