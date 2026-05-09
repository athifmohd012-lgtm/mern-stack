# 🏥 MediBook — MERN Doctor Appointment System

A full-stack doctor appointment scheduling application built with MongoDB, Express.js, React.js, and Node.js, featuring Admin and Patient roles.

---

## ✨ Features

### 👤 Patient
- Register & Login (JWT auth)
- Browse doctors with search & specialization filters
- Filter by available date
- Book appointments (smart slot selection)
- View upcoming & past appointments
- Cancel appointments
- System suggests next available slot on conflict

### 🛠️ Admin
- Secure login (pre-seeded)
- Full CRUD for doctors
- Manage doctor availability slots
- View all appointments (filter by status/date)
- Mark appointments complete or cancel them
- Dashboard: total patients, doctors, active bookings
- Manage patients

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <repo-url>
cd mern-doctor-app
npm run install-all
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Seed the Database

```bash
npm run seed
```

This creates:
- Admin account: `admin@clinic.com` / `admin123`
- 10 sample doctors with available slots for the next 7 days

### 4. Run Development Servers

```bash
# From root directory — runs both server and client
npm run dev
```

- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000

---

## 📁 Project Structure

```
mern-doctor-app/
├── package.json              # Root — concurrently scripts
├── server/
│   ├── index.js              # Entry point, MongoDB connect, auto-seed admin
│   ├── seed.js               # Sample data seeder
│   ├── .env.example          # Environment template
│   ├── models/
│   │   ├── User.js           # Patient & Admin schema
│   │   ├── Doctor.js         # Doctor + availableSlots schema
│   │   └── Appointment.js    # Appointment schema
│   ├── routes/
│   │   ├── auth.js           # /api/auth — login, register
│   │   ├── doctors.js        # /api/doctors — CRUD + slot management
│   │   ├── appointments.js   # /api/appointments — booking, cancel, stats
│   │   └── users.js          # /api/users — patient management
│   └── middleware/
│       └── auth.js           # JWT verify, adminOnly, patientOnly
└── client/
    └── src/
        ├── App.js            # Router + protected routes
        ├── App.css           # Global styles
        ├── context/
        │   └── AuthContext.js  # Login/register/logout state
        ├── utils/
        │   └── api.js         # Axios instance with JWT interceptor
        ├── components/
        │   ├── Navbar.js
        │   └── Navbar.css
        └── pages/
            ├── Login.js
            ├── Register.js
            ├── PatientDashboard.js
            ├── DoctorList.js       # Search + filter + pagination
            ├── BookAppointment.js  # Slot picker + conflict handling
            ├── MyAppointments.js   # Upcoming/Past/All tabs
            ├── AdminDashboard.js   # Stats + recent appointments
            ├── ManageDoctors.js    # Full CRUD + slot management modal
            ├── AdminAppointments.js
            └── ManagePatients.js
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register patient |
| POST | `/api/auth/login` | Public | Login any user |

### Doctors
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/doctors` | Public | List doctors (search, filter, paginate) |
| GET | `/api/doctors/specializations` | Public | All specializations |
| GET | `/api/doctors/:id` | Public | Single doctor |
| POST | `/api/doctors` | Admin | Add doctor |
| PUT | `/api/doctors/:id` | Admin | Update doctor |
| DELETE | `/api/doctors/:id` | Admin | Delete doctor |
| POST | `/api/doctors/:id/slots` | Admin | Add availability slots |
| DELETE | `/api/doctors/:id/slots/:slotId` | Admin | Remove slot |

### Appointments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/appointments` | Patient | Book appointment |
| GET | `/api/appointments/my` | Patient | Own appointments |
| GET | `/api/appointments` | Admin | All appointments |
| GET | `/api/appointments/stats` | Admin | Dashboard stats |
| PUT | `/api/appointments/:id/cancel` | Both | Cancel |
| PUT | `/api/appointments/:id/complete` | Admin | Mark complete |

---

## 🔒 Security

- Passwords hashed with **bcryptjs** (salt rounds: 10)
- Auth via **JWT** (7-day expiry)
- Role-based middleware on every protected route
- Double-booking prevented at DB query + slot level

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Context API |
| HTTP Client | Axios with interceptors |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Fonts | Syne (headings) + DM Sans (body) |

---

## 💡 Bonus Features Included

- ✅ Pagination on doctor list & admin tables
- ✅ Search doctors by name or specialization
- ✅ Responsive UI (mobile-friendly)
- ✅ Next-available slot suggestion on conflict
- ✅ Slot management with visual booked/free status
- ✅ Tab filtering (upcoming / past / all appointments)
- ✅ Auto-seed admin on first server start
