const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { protect, adminOnly, doctorOnly } = require('../middleware/auth');

const getCleanFutureSlots = (slots = []) => {
  const today = new Date().toISOString().split('T')[0];
  return slots.filter(s => s.date && s.time && s.date >= today);
};

const addSlotsToDoctor = async (doctor, slots) => {
  const cleanSlots = getCleanFutureSlots(slots);
  if (!cleanSlots.length) {
    const err = new Error('Add at least one future slot');
    err.statusCode = 400;
    throw err;
  }

  let added = 0;
  for (const slot of cleanSlots) {
    const exists = doctor.availableSlots.some(s => s.date === slot.date && s.time === slot.time);
    if (!exists) {
      doctor.availableSlots.push({ date: slot.date, time: slot.time, isBooked: false });
      added++;
    }
  }

  await doctor.save();
  return { doctor, added };
};

// GET /api/doctors  (public - with filters & pagination)
router.get('/', async (req, res) => {
  try {
    const { specialization, date, search, page = 1, limit = 9, isActive } = req.query;
    const query = { isActive: true };

    if (isActive === 'all') delete query.isActive;
    if (isActive === 'false') query.isActive = false;

    if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { specialization: { $regex: search, $options: 'i' } }
    ];
    if (date) query['availableSlots'] = { $elemMatch: { date, isBooked: false } };

    const total = await Doctor.countDocuments(query);
    const doctors = await Doctor.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ rating: -1 });

    res.json({ doctors, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/doctors/specializations
router.get('/specializations', async (req, res) => {
  try {
    const specs = await Doctor.distinct('specialization');
    res.json(specs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/doctors/me  (doctor - own profile and slots)
router.get('/me', protect, doctorOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ email: req.user.email });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doctors/me/slots  (doctor - add own availability slots)
router.post('/me/slots', protect, doctorOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ email: req.user.email });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const result = await addSlotsToDoctor(doctor, req.body.slots);
    res.json(result.doctor);
  } catch (err) {
    res.status(err.statusCode || 400).json({ message: err.message });
  }
});

// DELETE /api/doctors/me/slots/:slotId  (doctor - delete own free slot)
router.delete('/me/slots/:slotId', protect, doctorOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ email: req.user.email });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const slot = doctor.availableSlots.id(req.params.slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    if (slot.isBooked) return res.status(400).json({ message: 'Booked slots cannot be deleted' });

    doctor.availableSlots = doctor.availableSlots.filter(s => s._id.toString() !== req.params.slotId);
    await doctor.save();
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/doctors/:id  (public)
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doctors  (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { password, ...doctorData } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Doctor password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email: doctorData.email });
    if (existingUser) return res.status(400).json({ message: 'A user with this email already exists' });

    const doctor = await Doctor.create(doctorData);
    try {
      const hashed = await bcrypt.hash(password, 10);
      await User.create({
        name: `Dr. ${doctor.name}`,
        email: doctor.email,
        password: hashed,
        role: 'doctor',
        phone: doctor.phone
      });
    } catch (userErr) {
      await Doctor.findByIdAndDelete(doctor._id);
      throw userErr;
    }

    res.status(201).json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/doctors/:id  (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { password, ...doctorData } = req.body;
    const existingDoctor = await Doctor.findById(req.params.id);
    if (!existingDoctor) return res.status(404).json({ message: 'Doctor not found' });

    const existingDoctorUser = await User.findOne({ email: existingDoctor.email, role: 'doctor' });
    if (!existingDoctorUser && !password) {
      return res.status(400).json({ message: 'Set a password to create this doctor login' });
    }
    if (doctorData.email !== existingDoctor.email) {
      const userWithNewEmail = await User.findOne({ email: doctorData.email });
      if (userWithNewEmail) return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const doctor = await Doctor.findByIdAndUpdate(req.params.id, doctorData, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const userUpdate = {
      name: `Dr. ${doctor.name}`,
      email: doctor.email,
      phone: doctor.phone,
      role: 'doctor'
    };
    if (password) {
      if (password.length < 6) return res.status(400).json({ message: 'Doctor password must be at least 6 characters' });
      userUpdate.password = await bcrypt.hash(password, 10);
    }

    await User.findOneAndUpdate(
      { email: existingDoctor.email, role: 'doctor' },
      userUpdate,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/doctors/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    await User.findOneAndDelete({ email: doctor.email, role: 'doctor' });
    res.json({ message: 'Doctor deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doctors/:id/slots  (admin only) - add availability slots
router.post('/:id/slots', protect, adminOnly, async (req, res) => {
  try {
    const { slots } = req.body; // [{ date, time }]
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    await addSlotsToDoctor(doctor, slots);
    res.json(doctor);
  } catch (err) {
    res.status(err.statusCode || 400).json({ message: err.message });
  }
});

// DELETE /api/doctors/:id/slots/:slotId  (admin only)
router.delete('/:id/slots/:slotId', protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    doctor.availableSlots = doctor.availableSlots.filter(s => s._id.toString() !== req.params.slotId);
    await doctor.save();
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
