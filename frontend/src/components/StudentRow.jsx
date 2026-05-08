import React from "react";
import { HiCheckCircle, HiXCircle, HiClock, HiMinusCircle } from "react-icons/hi";
import AttendanceButtons from "./AttendanceButtons";

const statusConfig = {
  Present: {
    badge: "status-badge-present",
    icon: HiCheckCircle,
    dot: "bg-emerald-500",
  },
  Absent: {
    badge: "status-badge-absent",
    icon: HiXCircle,
    dot: "bg-red-500",
  },
  Late: {
    badge: "status-badge-late",
    icon: HiClock,
    dot: "bg-amber-500",
  },
  Unmarked: {
    badge: "status-badge-unmarked",
    icon: HiMinusCircle,
    dot: "bg-slate-300",
  },
};

const StudentRow = ({ student, index, status, onMark }) => {
  const currentStatus = status || "Unmarked";
  const config = statusConfig[currentStatus];
  const Icon = config.icon;

  return (
    <tr className="table-row animate-fade-in group">
      {/* Index */}
      <td className="px-4 py-3 text-center">
        <span className="text-xs text-slate-400 font-medium">{index + 1}</span>
      </td>

      {/* Roll Number */}
      <td className="px-4 py-3">
        <span className="inline-flex items-center justify-center w-16 h-7 bg-primary-50 text-primary-700 text-xs font-bold rounded-lg border border-primary-100">
          {student.rollNumber}
        </span>
      </td>

      {/* Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0">
            {student.studentName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {student.studentName}
            </p>
            <p className="text-[11px] text-slate-400">
              {student.class} - {student.section}
            </p>
          </div>
        </div>
      </td>

      {/* Status Badge */}
      <td className="px-4 py-3 hidden md:table-cell">
        <span className={config.badge}>
          <Icon className="text-xs" />
          {currentStatus}
        </span>
      </td>

      {/* Action Buttons */}
      <td className="px-4 py-3">
        <AttendanceButtons
          studentId={student._id}
          currentStatus={status}
          onMark={onMark}
        />
      </td>
    </tr>
  );
};

export default StudentRow;
