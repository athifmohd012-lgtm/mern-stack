const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, adminOnly, patientOnly, doctorOnly } = require('../middleware/auth');

// POST /api/appointments  (patient only)
router.post('/', protect, patientOnly, async (req, res) => {
  try {
    const { doctorId, date, time, notes } = req.body;
    const today = new Date().toISOString().split('T')[0];
    if (!doctorId || !date || !time) return res.status(400).json({ message: 'Doctor, date, and time are required' });
    if (date < today) return res.status(400).json({ message: 'Cannot book a past slot' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    if (!doctor.isActive) return res.status(400).json({ message: 'This doctor is not available for booking' });

    // Check slot exists
    const slot = doctor.availableSlots.find(s => s.date === date && s.time === time);
    if (!slot) return res.status(400).json({ message: 'This slot does not exist for the doctor' });

    // Check double booking
    if (slot.isBooked) {
      // Suggest next available slot
      const nextSlot = doctor.availableSlots.find(s => !s.isBooked && (s.date > date || (s.date === date && s.time > time)));
      return res.status(409).json({
        message: 'Slot already booked',
        nextAvailable: nextSlot || null
      });
    }

    // Check if patient already has appointment at same time
    const conflict = await Appointment.findOne({
      patientId: req.user._id, date, time, status: 'booked'
    });
    if (conflict) return res.status(409).json({ message: 'You already have an appointment at this time' });

    const doctorConflict = await Appointment.findOne({
      doctorId, date, time, status: 'booked'
    });
    if (doctorConflict) return res.status(409).json({ message: 'Slot already booked' });

    // Book the slot
    slot.isBooked = true;
    await doctor.save();

    const appointment = await Appointment.create({
      patientId: req.user._id, doctorId, date, time, notes, status: 'booked'
    });

    await appointment.populate('doctorId', 'name specialization consultationFee');
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/my  (patient - own appointments)
router.get('/my', protect, patientOnly, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { type = 'all' } = req.query;

    let query = { patientId: req.user._id };
    if (type === 'upcoming') query = { ...query, date: { $gte: today }, status: 'booked' };
    if (type === 'past') query = { ...query, $or: [{ date: { $lt: today } }, { status: 'cancelled' }] };

    const appointments = await Appointment.find(query)
      .populate('doctorId', 'name specialization consultationFee phone')
      .sort({ date: 1, time: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/doctor/my  (doctor - own appointments)
router.get('/doctor/my', protect, doctorOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ email: req.user.email });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const { status, date } = req.query;
    const query = { doctorId: doctor._id };
    if (status) query.status = status;
    if (date) query.date = date;

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: 1, time: 1 });

    res.json({ doctor, appointments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments  (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (date) query.date = date;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, time: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ appointments, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/stats  (admin only)
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const User = require('../models/User');
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalAppointments = await Appointment.countDocuments();
    const activeBookings = await Appointment.countDocuments({ status: 'booked' });
    const cancelledToday = await Appointment.countDocuments({
      status: 'cancelled', date: new Date().toISOString().split('T')[0]
    });
    const totalDoctors = await Doctor.countDocuments();
    res.json({ totalPatients, totalAppointments, activeBookings, cancelledToday, totalDoctors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/appointments/:id/cancel  (patient or admin)
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    // Only patient owner, admin, or assigned doctor can cancel
    if (req.user.role === 'patient' && appointment.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ email: req.user.email });
      if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    appointment.status = 'cancelled';
    await appointment.save();

    // Free up the slot
    const doctor = await Doctor.findById(appointment.doctorId);
    if (doctor) {
      const slot = doctor.availableSlots.find(s => s.date === appointment.date && s.time === appointment.time);
      if (slot) { slot.isBooked = false; await doctor.save(); }
    }

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/appointments/:id/complete  (admin or assigned doctor)
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (req.user.role === 'patient') {
      return res.status(403).json({ message: 'Admin or doctor access only' });
    }
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ email: req.user.email });
      if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    appointment.status = 'completed';
    await appointment.save();
    await appointment.populate('patientId', 'name email');
    await appointment.populate('doctorId', 'name');
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
