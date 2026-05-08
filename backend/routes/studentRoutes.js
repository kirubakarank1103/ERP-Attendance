const express = require("express");
const router = express.Router();
const {
  getStudents,
  getStudentById,
  createStudent,
  seedStudents,
  getClassesAndSections,
} = require("../controllers/studentController");

router.get("/", getStudents);
router.get("/filters", getClassesAndSections);
router.get("/:id", getStudentById);
router.post("/", createStudent);
router.post("/seed", seedStudents);

module.exports = router;
