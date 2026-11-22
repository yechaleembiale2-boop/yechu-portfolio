/**
 * Main Application Server
 * Yechale Embiale - Full-Stack Portfolio Application
 * Architecture: Node.js / Express.js / PostgreSQL RESTful API
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================================
// CORE MIDDLEWARE
// ============================================================================
// CORS Configuration: Allow frontend from different dev origins (e.g. Live Server, localhost)
const corsOptions = {
  origin: '*', // Allow all origins for convenient local evaluation and production hosting
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Logger (Development Mode)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`🌐 [${timestamp}] ${req.method} ${req.url}`);
    next();
  });
}

// ============================================================================
// STATIC ASSET SERVING
// ============================================================================
// Serves frontend directory directly so the entire stack works on a single port!
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// ============================================================================
// API ROUTES
// ============================================================================
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/messages', messageRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    app: 'Yechale Embiale Developer Portfolio API',
    version: '1.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Admin Route Direct Shortcut
app.get('/admin', (req, res) => {
  res.sendFile(path.join(frontendPath, 'admin.html'));
});

// Fallback to index.html for root or SPA navigation
app.get('*', (req, res, next) => {
  if (req.url.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API route not found.' });
  }
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Centralized Error Handler
app.use(errorHandler);

// ============================================================================
// SERVER INITIALIZATION
// ============================================================================
const startServer = async () => {
  try {
    // Attempt database verification
    await testConnection();

    app.listen(PORT, () => {
      console.log('====================================================');
      console.log(`🚀 Portfolio API Server is running!`);
      console.log(`📍 Local URL:     http://localhost:${PORT}`);
      console.log(`💼 Main Site:     http://localhost:${PORT}/`);
      console.log(`🔐 Admin Panel:   http://localhost:${PORT}/admin.html`);
      console.log(`🩺 Health API:    http://localhost:${PORT}/api/health`);
      console.log(`📁 Static files:  ${frontendPath}`);
      console.log('====================================================');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Graceful shutdown handling
process.on('SIGINT', () => {
  console.log('\n🛑 Gracefully shutting down from SIGINT (Ctrl+C)...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Gracefully shutting down from SIGTERM...');
  process.exit(0);
});

if (require.main === module) {
  startServer();
}

module.exports = app;
