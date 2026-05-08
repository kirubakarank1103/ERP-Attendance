import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  HiCheckCircle,
  HiRefresh,
  HiSave,
  HiDatabase,
  HiLightningBolt,
  HiDownload,
  HiClock,
} from "react-icons/hi";

import { studentAPI, attendanceAPI } from "../utils/api";
import SummaryCards from "../components/SummaryCards";
import FilterSection from "../components/FilterSection";
import SearchBar from "../components/SearchBar";
import StudentTable from "../components/StudentTable";

const AttendancePage = ({ preSelectedDate, onDateUsed }) => {
  const today = new Date().toISOString().split("T")[0];

  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);

  const [filters, setFilters] = useState({
    date: today,
    class: "",
    section: "",
  });

  // Apply pre-selected date from Calendar page
  useEffect(() => {
    if (preSelectedDate) {
      setFilters((prev) => ({ ...prev, date: preSelectedDate }));
      if (onDateUsed) onDateUsed();
    }
  }, [preSelectedDate, onDateUsed]);

  // Fetch filter options
  useEffect(() => {
    studentAPI
      .getFilters()
      .then((res) => {
        setClassOptions(res.data.data.classes || []);
        setSectionOptions(res.data.data.sections || []);
      })
      .catch(() => {});
  }, []);

  // Fetch students whenever class/section changes
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.class) params.class = filters.class;
      if (filters.section) params.section = filters.section;
      if (search) params.search = search;

      const res = await studentAPI.getAll(params);
      setStudents(res.data.data || []);
    } catch (err) {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [filters.class, filters.section, search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Fetch attendance for current filters+date
  const fetchAttendance = useCallback(async () => {
    try {
      const params = { date: filters.date };
      if (filters.class) params.class = filters.class;
      if (filters.section) params.section = filters.section;

      const res = await attendanceAPI.getAll(params);
      const map = {};
      (res.data.data || []).forEach((att) => {
        map[att.studentId._id || att.studentId] = att.status;
      });
      setAttendanceMap(map);
    } catch (err) {
      // silent
    }
  }, [filters.date, filters.class, filters.section]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Apply search locally too
  useEffect(() => {
    if (!search) {
      setFilteredStudents(students);
      return;
    }
    const q = search.toLowerCase();
    setFilteredStudents(
      students.filter(
        (s) =>
          s.studentName.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q)
      )
    );
  }, [search, students]);

  // Mark individual student
  const handleMark = (studentId, status) => {
    setAttendanceMap((prev) => {
      const newMap = { ...prev };
      if (newMap[studentId] === status) {
        delete newMap[studentId]; // Toggle off
      } else {
        newMap[studentId] = status;
      }
      return newMap;
    });
  };

  // Mark all present
  const handleMarkAllPresent = () => {
    const map = {};
    students.forEach((s) => {
      map[s._id] = "Present";
    });
    setAttendanceMap(map);
    toast.success(`All ${students.length} students marked Present!`);
  };

  // Clear all attendance
  const handleClearAll = () => {
    setAttendanceMap({});
    toast("Attendance cleared", { icon: "🗑️" });
  };

  // Save attendance
  const handleSave = async () => {
    const markedStudents = students.filter((s) => attendanceMap[s._id]);

    if (markedStudents.length === 0) {
      toast.error("Please mark attendance for at least one student");
      return;
    }

    setSaving(true);
    try {
      const records = markedStudents.map((s) => ({
        studentId: s._id,
        rollNumber: s.rollNumber,
        studentName: s.studentName,
        class: s.class,
        section: s.section,
        date: filters.date,
        status: attendanceMap[s._id],
        teacherId: "teacher_001",
      }));

      await attendanceAPI.saveBulk(records);
      toast.success(
        `✅ Attendance saved for ${records.length} students!`
      );
    } catch (err) {
      toast.error("Failed to save attendance. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Seed sample students
  const handleSeed = async () => {
    setSeeding(true);
    try {
      await studentAPI.seed();
      toast.success("Sample students loaded successfully!");
      await fetchStudents();
      const res = await studentAPI.getFilters();
      setClassOptions(res.data.data.classes || []);
      setSectionOptions(res.data.data.sections || []);
    } catch (err) {
      toast.error("Failed to load sample data");
    } finally {
      setSeeding(false);
    }
  };

  const markedCount = Object.keys(attendanceMap).length;
  const unmarkedCount = students.length - markedCount;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-6 bg-gradient-to-b from-primary-500 to-primary-700 rounded-full" />
                <h2 className="text-xl font-bold text-slate-800">
                  Attendance Marking
                </h2>
              </div>
              <p className="text-sm text-slate-500 pl-3">
                Mark and manage daily student attendance records
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex items-center gap-2 flex-wrap">


              <button
                onClick={handleMarkAllPresent}
                disabled={students.length === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-semibold hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiCheckCircle className="text-base" />
                <span className="hidden sm:inline">Mark All Present</span>
                <span className="sm:hidden">All Present</span>
              </button>

              <button
                onClick={handleClearAll}
                disabled={markedCount === 0}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-sm font-semibold hover:bg-slate-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <HiRefresh className="text-base" />
                Clear
              </button>

              <button
                onClick={handleSave}
                disabled={saving || markedCount === 0}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white text-sm font-semibold hover:from-primary-600 hover:to-primary-800 transition-all duration-200 shadow-md hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <HiSave className="text-base" />
                )}
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Summary Cards */}
        <SummaryCards students={students} attendanceMap={attendanceMap} />

        {/* Filters */}
        <FilterSection
          filters={filters}
          setFilters={setFilters}
          classOptions={classOptions}
          sectionOptions={sectionOptions}
        />

        {/* Search & Status Bar */}
        <div className="card !py-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <SearchBar value={search} onChange={setSearch} />

            {/* Progress indicator */}
            {students.length > 0 && (
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="flex h-2 w-32 rounded-full overflow-hidden bg-slate-100">
                    <div
                      className="bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${
                          students.length
                            ? (
                                (Object.values(attendanceMap).filter(
                                  (s) => s === "Present"
                                ).length /
                                  students.length) *
                                100
                              ).toFixed(0)
                            : 0
                        }%`,
                      }}
                    />
                    <div
                      className="bg-amber-400 transition-all duration-500"
                      style={{
                        width: `${
                          students.length
                            ? (
                                (Object.values(attendanceMap).filter(
                                  (s) => s === "Late"
                                ).length /
                                  students.length) *
                                100
                              ).toFixed(0)
                            : 0
                        }%`,
                      }}
                    />
                    <div
                      className="bg-red-400 transition-all duration-500"
                      style={{
                        width: `${
                          students.length
                            ? (
                                (Object.values(attendanceMap).filter(
                                  (s) => s === "Absent"
                                ).length /
                                  students.length) *
                                100
                              ).toFixed(0)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
                    {markedCount}/{students.length} marked
                  </span>
                </div>

                {unmarkedCount > 0 && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                    <HiLightningBolt />
                    {unmarkedCount} pending
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Student Table */}
        <StudentTable
          students={search ? filteredStudents : students}
          attendanceMap={attendanceMap}
          onMark={handleMark}
          loading={loading}
        />

        {/* Footer Save Bar */}
        {students.length > 0 && (
          <div className="sticky bottom-4 animate-slide-up z-10">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-card border border-slate-100 px-5 py-4 flex flex-col xl:flex-row items-center justify-between gap-4">
              
              {/* Left: Status Counts */}
              <div className="flex-1 flex flex-wrap items-center justify-center xl:justify-start gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Present: {Object.values(attendanceMap).filter((s) => s === "Present").length}
                </div>
                <div className="flex items-center gap-1.5 text-red-500 font-semibold">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  Absent: {Object.values(attendanceMap).filter((s) => s === "Absent").length}
                </div>
                <div className="flex items-center gap-1.5 text-amber-500 font-semibold">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                  Late: {Object.values(attendanceMap).filter((s) => s === "Late").length}
                </div>
              </div>

              {/* Center: Marked / Pending */}
              <div className="flex items-center justify-center gap-6 text-sm font-bold border-y xl:border-y-0 xl:border-x border-slate-200 py-2 xl:py-0 xl:px-8 w-full xl:w-auto">
                <div className="flex items-center gap-2 text-primary-600">
                  <HiCheckCircle className="text-lg" />
                  <span>Total Marked: {markedCount}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <HiClock className="text-lg" />
                  <span>Total Pending: {unmarkedCount}</span>
                </div>
              </div>

              {/* Right: Button */}
              <div className="flex-1 flex justify-center xl:justify-end w-full xl:w-auto">
                <button
                  onClick={handleSave}
                  disabled={saving || markedCount === 0}
                  className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white text-sm font-bold hover:from-primary-600 hover:to-primary-800 transition-all duration-200 shadow-md hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto justify-center"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <HiSave className="text-base" />
                  )}
                  {saving ? "Saving..." : "Save Attendance"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;
