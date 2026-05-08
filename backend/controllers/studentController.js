const Student = require("../models/Student");

// GET all students with optional filters
exports.getStudents = async (req, res) => {
  try {
    const { class: className, section, search } = req.query;
    let filter = { isActive: true };

    if (className) filter.class = className;
    if (section) filter.section = section.toUpperCase();

    if (search) {
      filter.$or = [
        { studentName: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
      ];
    }

    const students = await Student.find(filter).sort({ rollNumber: 1 });

    res.json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching students",
      error: error.message,
    });
  }
};

// GET single student
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching student",
      error: error.message,
    });
  }
};

// POST create student
exports.createStudent = async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Roll number already exists",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error creating student",
      error: error.message,
    });
  }
};

// POST bulk seed students
exports.seedStudents = async (req, res) => {
  try {
    const sampleStudents = [];
    const classes = ["10", "11", "12"];
    const sections = ["A", "B", "C"];
    const names = [
      "Aarav Kumar", "Priya Sharma", "Rahul Verma", "Ananya Singh",
      "Vikram Patel", "Kavya Nair", "Arjun Reddy", "Sneha Iyer",
      "Karthik Raj", "Divya Menon", "Siddharth Joshi", "Pooja Gupta",
      "Aditya Rao", "Nisha Pillai", "Rohan Desai", "Meera Krishnan",
      "Suresh Babu", "Lakshmi Devi", "Ganesh Murthy", "Radha Venkat",
    ];

    let rollCounter = 1;

    for (const cls of classes) {
      for (const sec of sections) {
        for (let i = 0; i < 5; i++) {
          sampleStudents.push({
            rollNumber: `${cls}${sec}${String(rollCounter).padStart(2, "0")}`,
            studentName: names[(rollCounter - 1) % names.length],
            class: cls,
            section: sec,
          });
          rollCounter++;
        }
      }
    }

    // Delete existing and insert fresh
    await Student.deleteMany({});
    const inserted = await Student.insertMany(sampleStudents);

    res.status(201).json({
      success: true,
      message: `${inserted.length} students seeded successfully`,
      data: inserted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error seeding students",
      error: error.message,
    });
  }
};

// GET unique classes and sections
exports.getClassesAndSections = async (req, res) => {
  try {
    const classes = await Student.distinct("class");
    const sections = await Student.distinct("section");

    res.json({
      success: true,
      data: {
        classes: classes.sort(),
        sections: sections.sort(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching classes",
      error: error.message,
    });
  }
};
