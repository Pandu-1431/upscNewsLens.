/**
 * UpscLensNews Backend Server
 * Principal Backend Architecture: Node.js + Express + PostgreSQL (pg pooling)
 * Entry point with CORS, middleware, and database initialization
 */

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== DATABASE POOL INITIALIZATION ====================
// Native PostgreSQL connection pooling for optimal performance and resource management
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'upsc_lens_news',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Connection pool event handlers for production reliability
pool.on('error', (err) => {
  console.error('Unexpected connection pool error:', err);
  process.exit(-1);
});

pool.on('connect', () => {
  console.log('✓ Database connection established');
});

// Test pool connectivity on startup
pool.query('SELECT 1 as test', (err, result) => {
  if (err) {
    console.error('✗ Database connection failed:', err);
    process.exit(1);
  } else {
    console.log('✓ Database pool initialized successfully');
  }
});

// ==================== MIDDLEWARE CONFIGURATION ====================

// CORS configuration: allow frontend requests from designated origins
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// Body parsing middleware for JSON and form data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging middleware for debugging and monitoring
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Custom middleware to attach pool to request object for route access
app.use((req, res, next) => {
  req.pool = pool;
  next();
});

// ==================== RESPONSE STANDARDIZATION ====================

// Middleware to attach standard response methods
app.use((req, res, next) => {
  // Success response with UpscLensNews message
  res.success = (data, statusCode = 200) => {
    return res.status(statusCode).json({
      status: 'success',
      message: 'Thanks for choosing UpscLensNews!',
      data,
      timestamp: new Date().toISOString(),
    });
  };

  // Error response with consistent format
  res.error = (message, statusCode = 400, errorDetails = null) => {
    return res.status(statusCode).json({
      status: 'error',
      message,
      error_details: errorDetails,
      timestamp: new Date().toISOString(),
    });
  };

  next();
});

// ==================== ROUTE REGISTRATION ====================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.success({
    server: 'UpscLensNews Backend',
    status: 'operational',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Import and register content routes (public)
const contentRoutes = require('./routes/content');
app.use('/api', contentRoutes);

// Import and register admin routes (protected - requires authentication)
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

// ==================== ERROR HANDLING ====================

// 404 handler for undefined routes
app.use((req, res) => {
  res.error('Route not found', 404, { requested_path: req.path });
});

// Global error handler for unhandled exceptions
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.error(
    'Internal server error',
    500,
    process.env.NODE_ENV === 'development' ? err.message : null
  );
});

// ==================== SERVER INITIALIZATION ====================

const server = app.listen(PORT, () => {
  console.log(`\n╔════════════════════════════════════════╗`);
  console.log(`║  UpscLensNews Backend Server Started  ║`);
  console.log(`║  Port: ${PORT.toString().padEnd(29)}║`);
  console.log(`║  Environment: ${(process.env.NODE_ENV || 'development').padEnd(19)}║`);
  console.log(`╚════════════════════════════════════════╝\n`);
});

// Graceful shutdown handler
process.on('SIGTERM', async () => {
  console.log('SIGTERM received: initiating graceful shutdown...');
  server.close(async () => {
    await pool.end();
    console.log('Database connections closed. Server terminated.');
    process.exit(0);
  });
});

// Export for testing and external access
module.exports = { app, pool };
