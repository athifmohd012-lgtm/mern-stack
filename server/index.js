const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctors');
const appointmentRoutes = require('./routes/appointments');
const userRoutes = require('./routes/users');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Server is running' }));

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/doctor_appointment';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    await seedAdmin();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Seed admin account
async function seedAdmin() {
  const User = require('./models/User');
  const Doctor = require('./models/Doctor');
  const bcrypt = require('bcryptjs');
  const existing = await User.findOne({ role: 'admin' });
  if (!existing) {
    const hashed = await bcrypt.hash('admin123', 10);
    await User.create({ name: 'Admin', email: 'admin@clinic.com', password: hashed, role: 'admin' });
    console.log('👤 Admin seeded: admin@clinic.com / admin123');
  }

  const doctors = await Doctor.find();
  for (const doctor of doctors) {
    const existingDoctorUser = await User.findOne({ email: doctor.email });
    if (!existingDoctorUser) {
      const hashed = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: `Dr. ${doctor.name}`,
        email: doctor.email,
        password: hashed,
        role: 'doctor',
        phone: doctor.phone
      });
    }
  }
}

module.exports = app;
