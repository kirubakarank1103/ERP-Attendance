const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();
const connectDB = require("./config/db");
const Student = require("./models/Student");
const Attendance = require("./models/Attendance");

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const names = [
  "Aarav Kumar", "Priya Sharma", "Rahul Verma", "Ananya Singh",
  "Vikram Patel", "Kavya Nair", "Arjun Reddy", "Sneha Iyer",
  "Karthik Raj", "Divya Menon", "Siddharth Joshi", "Pooja Gupta",
  "Aditya Rao", "Nisha Pillai", "Rohan Desai", "Meera Krishnan",
  "Suresh Babu", "Lakshmi Devi", "Ganesh Murthy", "Radha Venkat",
];

// Helper to get unique classes and sections
const getFilterOptions = async () => {
  const classes = await Student.distinct("class", { isActive: true });
  const sections = await Student.distinct("section", { isActive: true });
  return {
    classes: classes.sort(),
    sections: sections.sort(),
  };
};

// ─── STUDENT ROUTES ──────────────────────────────────────────────────────────

// GET /api/students
app.get("/api/students", async (req, res) => {
  try {
    const { class: cls, section, search } = req.query;
    let query = { isActive: true };
    if (cls) query.class = cls;
    if (section) query.section = section;
    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
      ];
    }
    const result = await Student.find(query).sort({ rollNumber: 1 });
    res.json({ success: true, count: result.length, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/students/classes-sections
app.get("/api/students/classes-sections", async (req, res) => {
  try {
    const options = await getFilterOptions();
    res.json({ success: true, data: options });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/students
app.post("/api/students", async (req, res) => {
  try {
    const { rollNumber, studentName, class: cls, section } = req.body;
    const existing = await Student.findOne({ rollNumber });
    if (existing) {
      return res.status(400).json({ success: false, message: "Roll number already exists" });
    }
    const student = await Student.create({
      rollNumber,
      studentName,
      class: cls,
      section,
    });
    res.status(201).json({ success: true, message: "Student created successfully", data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/students/:id
app.put("/api/students/:id", async (req, res) => {
  try {
    const { rollNumber, studentName, class: cls, section } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    // Check duplicate roll number
    if (rollNumber && rollNumber !== student.rollNumber) {
      const duplicate = await Student.findOne({ rollNumber, _id: { $ne: req.params.id } });
      if (duplicate) return res.status(400).json({ success: false, message: "Roll number already exists" });
    }

    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { rollNumber, studentName, class: cls, section },
      { new: true }
    );
    res.json({ success: true, message: "Student updated successfully", data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/students/clear-all
app.delete("/api/students/clear-all", async (req, res) => {
  try {
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    res.json({ success: true, message: "All students and attendance records cleared from database." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/students/:id
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });
    
    await Student.findByIdAndUpdate(req.params.id, { isActive: false });
    // Cleanup attendance records
    await Attendance.deleteMany({ studentId: req.params.id });
    
    res.json({ success: true, message: "Student and their records deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ATTENDANCE ROUTES ───────────────────────────────────────────────────────

// GET /api/attendance
app.get("/api/attendance", async (req, res) => {
  try {
    const { class: cls, section, date } = req.query;
    let query = {};
    if (cls) query.class = cls;
    if (section) query.section = section;
    if (date) query.date = date;
    
    const result = await Attendance.find(query).sort({ rollNumber: 1 });
    res.json({ success: true, count: result.length, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/attendance/summary
app.get("/api/attendance/summary", async (req, res) => {
  try {
    const { class: cls, section, date } = req.query;
    let query = {};
    if (cls) query.class = cls;
    if (section) query.section = section;
    if (date) query.date = date;

    const records = await Attendance.find(query);
    const summary = { 
      Present: records.filter(r => r.status === "Present").length,
      Absent: records.filter(r => r.status === "Absent").length,
      Late: records.filter(r => r.status === "Late").length,
      Total: records.length 
    };
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/attendance
app.post("/api/attendance", async (req, res) => {
  try {
    const { studentId, date, status, teacherId, rollNumber, studentName, class: cls, section } = req.body;
    const record = await Attendance.findOneAndUpdate(
      { studentId, date },
      { status, teacherId, rollNumber, studentName, class: cls, section },
      { upsert: true, new: true }
    );
    res.json({ success: true, message: "Attendance saved", data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/attendance/bulk
app.post("/api/attendance/bulk", async (req, res) => {
  try {
    const { attendanceRecords: records } = req.body;
    for (const rec of records) {
      await Attendance.findOneAndUpdate(
        { studentId: rec.studentId, date: rec.date },
        rec,
        { upsert: true }
      );
    }
    res.json({ success: true, message: `Attendance saved for ${records.length} students` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/attendance/calendar
app.get("/api/attendance/calendar", async (req, res) => {
  try {
    const { class: cls, section, month, year } = req.query;
    let query = {};
    if (cls) query.class = cls;
    if (section) query.section = section;
    
    const records = await Attendance.find(query);
    const byDate = {};
    
    records.forEach(r => {
      // Basic month/year filtering if needed
      if (month && year) {
        const d = new Date(r.date);
        if (d.getMonth() + 1 !== parseInt(month) || d.getFullYear() !== parseInt(year)) return;
      }
      
      if (!byDate[r.date]) byDate[r.date] = { Present: 0, Absent: 0, Late: 0, total: 0 };
      byDate[r.date].total++;
      if (byDate[r.date][r.status] !== undefined) byDate[r.date][r.status]++;
    });
    
    res.json({ success: true, data: byDate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── HEALTH CHECK ────────────────────────────────────────────────────────────

app.get("/api/health", async (req, res) => {
  const count = await Student.countDocuments({ isActive: true });
  res.json({ status: "OK", message: "Attendance System API Running (MongoDB)", students: count });
});

// ─── ERROR HANDLERS ──────────────────────────────────────────────────────────

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal Server Error", error: err.message });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── START SERVER ────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`💾 Mode: Persistent MongoDB Storage`);
});

module.exports = app;
