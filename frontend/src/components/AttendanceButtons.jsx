import React from "react";
import { HiCheckCircle, HiXCircle, HiClock } from "react-icons/hi";

const AttendanceButtons = ({ studentId, currentStatus, onMark }) => {
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => onMark(studentId, "Present")}
        className={`btn-present ${currentStatus === "Present" ? "active" : ""}`}
        title="Mark Present"
      >
        <HiCheckCircle className="text-sm" />
        <span className="hidden sm:inline">Present</span>
      </button>

      <button
        onClick={() => onMark(studentId, "Absent")}
        className={`btn-absent ${currentStatus === "Absent" ? "active" : ""}`}
        title="Mark Absent"
      >
        <HiXCircle className="text-sm" />
        <span className="hidden sm:inline">Absent</span>
      </button>

      <button
        onClick={() => onMark(studentId, "Late")}
        className={`btn-late ${currentStatus === "Late" ? "active" : ""}`}
        title="Mark Late"
      >
        <HiClock className="text-sm" />
        <span className="hidden sm:inline">Late</span>
      </button>
    </div>
  );
};

export default AttendanceButtons;
