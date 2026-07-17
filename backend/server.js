/**
 * Main Express server.
 * - Loads env, sets up middleware, mounts routes
 * - Initializes SQLite database (creates tables + seeds on first run)
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

// const { initDatabase } = require('./database/test');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const doctorRoutes = require('./routes/doctor.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const reviewRoutes = require('./routes/review.routes');
const adminRoutes = require('./routes/admin.routes');
const specializationRoutes = require('./routes/specialization.routes');
const paymentRoutes = require('./routes/paymentRoutes');
const app = express();

// ---- Global middleware ----
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---- Health check ----
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Docflix API' }));

// ---- API routes ----
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/specializations', specializationRoutes);
app.use('/api/payments', paymentRoutes);
// ---- 404 + error handler ----
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

// ---- Boot ----
const PORT = process.env.PORT || 5000;
// initDatabase();
app.listen(PORT, () => {
  console.log(`\n Docflix API running on http://localhost:${PORT}\n`);
});
