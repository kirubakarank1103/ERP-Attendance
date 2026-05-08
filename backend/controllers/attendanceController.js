const Attendance = require("../models/Attendance");
const Student = require("../models/Student");

// GET attendance with filters
exports.getAttendance = async (req, res) => {
  try {
    const { class: className, section, date } = req.query;
    let filter = {};

    if (className) filter.class = className;
    if (section) filter.section = section.toUpperCase();
    if (date) filter.date = date;

    const attendance = await Attendance.find(filter)
      .populate("studentId", "studentName rollNumber")
      .sort({ rollNumber: 1 });

    res.json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching attendance",
      error: error.message,
    });
  }
};

// POST save single attendance
exports.saveAttendance = async (req, res) => {
  try {
    const { studentId, rollNumber, studentName, class: cls, section, date, status, teacherId } = req.body;

    // Upsert: create or update
    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date },
      { studentId, rollNumber, studentName, class: cls, section, date, status, teacherId },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Attendance saved successfully",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error saving attendance",
      error: error.message,
    });
  }
};

// POST save bulk attendance
exports.saveBulkAttendance = async (req, res) => {
  try {
    const { attendanceRecords } = req.body;

    if (!Array.isArray(attendanceRecords) || attendanceRecords.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Attendance records array is required",
      });
    }

    const operations = attendanceRecords.map((record) => ({
      updateOne: {
        filter: { studentId: record.studentId, date: record.date },
        update: { $set: record },
        upsert: true,
      },
    }));

    const result = await Attendance.bulkWrite(operations);

    res.status(200).json({
      success: true,
      message: `Attendance saved for ${attendanceRecords.length} students`,
      data: {
        upserted: result.upsertedCount,
        modified: result.modifiedCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error saving bulk attendance",
      error: error.message,
    });
  }
};

// PUT update attendance
exports.updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.json({
      success: true,
      message: "Attendance updated",
      data: attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating attendance",
      error: error.message,
    });
  }
};

// GET attendance summary
exports.getAttendanceSummary = async (req, res) => {
  try {
    const { class: className, section, date } = req.query;
    let filter = {};

    if (className) filter.class = className;
    if (section) filter.section = section.toUpperCase();
    if (date) filter.date = date;

    const summary = await Attendance.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const result = { Present: 0, Absent: 0, Late: 0, Total: 0 };
    summary.forEach((item) => {
      result[item._id] = item.count;
      result.Total += item.count;
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching summary",
      error: error.message,
    });
  }
};
