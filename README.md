# 📚 EduTrack - Attendance Management System
### MERN Stack | ERP Module

A premium, production-ready Attendance Marking system built with MongoDB, Express.js, React.js, and Node.js.

---

## 📁 Project Structure

```
attendance-system/
├── backend/
│   ├── controllers/
│   │   ├── studentController.js
│   │   └── attendanceController.js
│   ├── models/
│   │   ├── Student.js
│   │   └── Attendance.js
│   ├── routes/
│   │   ├── studentRoutes.js
│   │   └── attendanceRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── SummaryCards.jsx
    │   │   ├── FilterSection.jsx
    │   │   ├── SearchBar.jsx
    │   │   ├── StudentTable.jsx
    │   │   ├── StudentRow.jsx
    │   │   ├── AttendanceButtons.jsx
    │   │   └── LoadingSpinner.jsx
    │   ├── pages/
    │   │   └── AttendancePage.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## 🚀 Quick Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### Step 1: Setup Backend

```bash
cd backend
npm install
```

Edit `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/attendance_db
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

---

### Step 2: Setup Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

### Step 3: Load Sample Data

Once both are running:
1. Open `http://localhost:3000`
2. Click **"Load Sample Data"** button
3. 45 sample students across Class 10, 11, 12 (Sections A, B, C) will be added
4. Start marking attendance!

---

## 🔌 API Endpoints

### Students
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students (with filters) |
| GET | `/api/students/:id` | Get single student |
| POST | `/api/students` | Create new student |
| POST | `/api/students/seed` | Seed sample students |
| GET | `/api/students/filters` | Get available classes & sections |

**Query Params for GET /api/students:**
- `class` - Filter by class (e.g. `10`, `11`, `12`)
- `section` - Filter by section (e.g. `A`, `B`)
- `search` - Search by name or roll number

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/attendance` | Get attendance records |
| GET | `/api/attendance/summary` | Get summary stats |
| POST | `/api/attendance` | Save single attendance |
| POST | `/api/attendance/bulk` | Save bulk attendance |
| PUT | `/api/attendance/:id` | Update attendance record |

---

## 📊 MongoDB Schemas

### Student Schema
```js
{
  rollNumber: String (unique),
  studentName: String,
  class: String,
  section: String,
  email: String,
  phone: String,
  isActive: Boolean
}
```

### Attendance Schema
```js
{
  studentId: ObjectId (ref: Student),
  rollNumber: String,
  studentName: String,
  class: String,
  section: String,
  date: String (YYYY-MM-DD),
  status: "Present" | "Absent" | "Late",
  teacherId: String
}
```

---

## ✨ Features

- ✅ Mark Present / Absent / Late per student
- ✅ Color-coded buttons (Green/Red/Yellow)
- ✅ Mark All Present quick action
- ✅ Clear all attendance
- ✅ Save to MongoDB (upsert — create or update)
- ✅ Date picker (auto selects today)
- ✅ Class & Section dropdown filters
- ✅ Real-time search by name or roll number
- ✅ Summary cards with live counts & percentages
- ✅ Progress bar showing marking completion
- ✅ Toast notifications
- ✅ Loading spinner
- ✅ Empty state UI
- ✅ Fully responsive (mobile/tablet/desktop)
- ✅ Sticky save bar at bottom

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18 |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Icons | React Icons |
| Notifications | React Hot Toast |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |

---

## 🔧 ERP Integration

This module is designed as a standalone ERP module. To integrate:

1. Replace `Navbar.jsx` with your ERP's navbar
2. Import `AttendancePage` into your ERP's router:
   ```jsx
   import AttendancePage from './attendance-system/pages/AttendancePage';
   // Add route: /attendance
   ```
3. Update `REACT_APP_API_URL` in your `.env` to point to your backend
4. Add auth middleware to the backend routes

---

## 👤 Author

Built for ERP School Management System
