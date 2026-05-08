const express = require("express");
const router = express.Router();
const {
  getAttendance,
  saveAttendance,
  saveBulkAttendance,
  updateAttendance,
  getAttendanceSummary,
} = require("../controllers/attendanceController");

router.get("/", getAttendance);
router.get("/summary", getAttendanceSummary);
router.post("/", saveAttendance);
router.post("/bulk", saveBulkAttendance);
router.put("/:id", updateAttendance);

module.exports = router;
