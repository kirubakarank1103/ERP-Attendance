import React from "react";
import { HiUsers, HiSortAscending } from "react-icons/hi";
import StudentRow from "./StudentRow";

const StudentTable = ({ students, attendanceMap, onMark, loading }) => {
  if (loading) {
    return (
      <div className="card">
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border-4 border-primary-100" />
            <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
          </div>
          <p className="text-sm text-slate-500 font-medium">Loading students...</p>
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="card">
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center">
            <HiUsers className="text-4xl text-slate-300" />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-slate-700">No Students Found</p>
            <p className="text-sm text-slate-400 mt-1">
              Try adjusting your filters or search query.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card !p-0 overflow-hidden">
      {/* Table header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <HiUsers className="text-primary-500 text-lg" />
          <h3 className="text-sm font-bold text-slate-800">Student List</h3>
          <span className="ml-1 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-bold rounded-full">
            {students.length}
          </span>
        </div>
        <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary-600 transition-colors font-medium">
          <HiSortAscending />
          Sort by Roll No.
        </button>
      </div>

      {/* Responsive table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-4 py-3 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-wider w-10">
                #
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Roll No.
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Student Name
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">
                Status
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Mark Attendance
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map((student, index) => (
              <StudentRow
                key={student._id}
                student={student}
                index={index}
                status={attendanceMap[student._id]}
                onMark={onMark}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentTable;
