require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/doctor_appointment';

const doctors = [
  { name: 'Priya Sharma', specialization: 'Cardiology', email: 'priya@medibook.com', phone: '+91 98765 11001', experience: 12, bio: 'Senior cardiologist with expertise in interventional cardiology and heart failure management.', consultationFee: 800, rating: 4.9 },
  { name: 'Arjun Mehta', specialization: 'Neurology', email: 'arjun@medibook.com', phone: '+91 98765 11002', experience: 9, bio: 'Specializes in stroke management, epilepsy, and neurodegenerative disorders.', consultationFee: 750, rating: 4.7 },
  { name: 'Sneha Patel', specialization: 'Dermatology', email: 'sneha@medibook.com', phone: '+91 98765 11003', experience: 7, bio: 'Expert in cosmetic dermatology, skin disorders, and laser treatments.', consultationFee: 600, rating: 4.8 },
  { name: 'Vikram Nair', specialization: 'Orthopedics', email: 'vikram@medibook.com', phone: '+91 98765 11004', experience: 15, bio: 'Joint replacement specialist with expertise in sports injuries and spinal surgery.', consultationFee: 900, rating: 4.6 },
  { name: 'Kavitha Reddy', specialization: 'Pediatrics', email: 'kavitha@medibook.com', phone: '+91 98765 11005', experience: 10, bio: 'Child health specialist focusing on developmental pediatrics and immunization.', consultationFee: 500, rating: 4.9 },
  { name: 'Rajesh Kumar', specialization: 'General Medicine', email: 'rajesh@medibook.com', phone: '+91 98765 11006', experience: 8, bio: 'General physician with special interest in diabetes management and preventive care.', consultationFee: 400, rating: 4.5 },
  { name: 'Anita Desai', specialization: 'Gynecology', email: 'anita@medibook.com', phone: '+91 98765 11007', experience: 11, bio: 'Specialist in maternal-fetal medicine, PCOS, and minimally invasive gynecological surgeries.', consultationFee: 700, rating: 4.8 },
  { name: 'Suresh Iyer', specialization: 'Ophthalmology', email: 'suresh@medibook.com', phone: '+91 98765 11008', experience: 13, bio: 'Cataract and refractive surgery expert with over 5,000 surgeries performed.', consultationFee: 650, rating: 4.7 },
  { name: 'Meena Joshi', specialization: 'Psychiatry', email: 'meena@medibook.com', phone: '+91 98765 11009', experience: 6, bio: 'Mental health specialist focusing on anxiety, depression, and cognitive behavioral therapy.', consultationFee: 850, rating: 4.6 },
  { name: 'Deepak Verma', specialization: 'ENT', email: 'deepak@medibook.com', phone: '+91 98765 11010', experience: 8, bio: 'Ear, nose and throat specialist with expertise in endoscopic surgeries.', consultationFee: 550, rating: 4.5 },
];

// Generate slots for the next 7 days
function generateSlots(doctorIndex) {
  const slots = [];
  const today = new Date();
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '16:00'];
  for (let d = 1; d <= 7; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() === 0) continue; // skip Sundays
    const dateStr = date.toISOString().split('T')[0];
    const dayTimes = times.filter((_, i) => (i + doctorIndex) % 3 !== 0); // slight variation per doctor
    dayTimes.forEach(time => slots.push({ date: dateStr, time, isBooked: false }));
  }
  return slots;
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Seed admin
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashed = await bcrypt.hash('admin123', 10);
      await User.create({ name: 'Admin', email: 'admin@clinic.com', password: hashed, role: 'admin' });
      console.log('✅ Admin created: admin@clinic.com / admin123');
    }

    // Seed doctors
    let added = 0;
    for (let i = 0; i < doctors.length; i++) {
      const exists = await Doctor.findOne({ email: doctors[i].email });
      if (!exists) {
        await Doctor.create({ ...doctors[i], availableSlots: generateSlots(i) });
        added++;
      }

      const doctorUserExists = await User.findOne({ email: doctors[i].email });
      if (!doctorUserExists) {
        const hashed = await bcrypt.hash('doctor123', 10);
        await User.create({
          name: `Dr. ${doctors[i].name}`,
          email: doctors[i].email,
          password: hashed,
          role: 'doctor',
          phone: doctors[i].phone
        });
      }
    }
    console.log(`✅ ${added} doctor(s) seeded`);
    console.log('Doctor login password for seeded doctors: doctor123');
    console.log('🎉 Seed complete!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
