require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/database');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static file
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ROUTES
const authRoutes = require('./routes/authRoutes');
const routeRoutes = require('./routes/routeRoutes');
const reportRoutes = require('./routes/reportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');

// AUTH MIDDLEWARE (INI FIX UTAMA)
const { authenticateToken } = require('./middleware/authMiddleware');

// HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend running' });
});

// PUBLIC
app.use('/api/auth', authRoutes);

// PROTECTED
app.use('/api/routes', authenticateToken, routeRoutes);
app.use('/api/reports', authenticateToken, reportRoutes);
app.use('/api/notifications', authenticateToken, notificationRoutes);
app.use('/api/bookmarks', authenticateToken, bookmarkRoutes);
app.use('/api/schedules', authenticateToken, scheduleRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route tidak ditemukan'
  });
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: 'Server error'
  });
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Backend jalan di port ${PORT}`);
});