import React, { useState, useEffect, useCallback } from "react";
import {
  HiChevronLeft,
  HiChevronRight,
  HiCalendar,
  HiCheckCircle,
  HiXCircle,
  HiClock,
  HiAcademicCap,
  HiUsers,
} from "react-icons/hi";
import { attendanceAPI, studentAPI } from "../utils/api";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Format date to YYYY-MM-DD
const fmt = (y, m, d) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

const CalendarPage = ({ onNavigateToAttendance }) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1); // 1-indexed
  const [calendarData, setCalendarData] = useState({}); // { "2026-05-07": { Present, Absent, Late, total } }
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayAttendance, setDayAttendance] = useState([]);
  const [loadingDay, setLoadingDay] = useState(false);
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [statusFilter, setStatusFilter] = useState("Present");

  // Load filter options
  useEffect(() => {
    studentAPI.getFilters().then((res) => {
      setClassOptions(res.data.data.classes || []);
      setSectionOptions(res.data.data.sections || []);
    }).catch(() => {});
  }, []);

  // Fetch calendar data whenever month/year/filters change
  const fetchCalendar = useCallback(async () => {
    try {
      const params = { month: viewMonth, year: viewYear };
      if (classFilter) params.class = classFilter;
      if (sectionFilter) params.section = sectionFilter;
      const res = await attendanceAPI.getCalendar(params);
      setCalendarData(res.data.data || {});
    } catch {
      setCalendarData({});
    }
  }, [viewMonth, viewYear, classFilter, sectionFilter]);

  useEffect(() => { fetchCalendar(); }, [fetchCalendar]);

  // Fetch attendance details when a date is clicked
  const fetchDayDetail = useCallback(async (date) => {
    setLoadingDay(true);
    try {
      const params = { date };
      if (classFilter) params.class = classFilter;
      if (sectionFilter) params.section = sectionFilter;
      const res = await attendanceAPI.getAll(params);
      setDayAttendance(res.data.data || []);
    } catch {
      setDayAttendance([]);
    } finally {
      setLoadingDay(false);
    }
  }, [classFilter, sectionFilter]);

  const handleDateClick = (date) => {
    setSelectedDate(date);
    fetchDayDetail(date);
  };

  const prevMonth = () => {
    if (viewMonth === 1) { setViewMonth(12); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
    setSelectedDate(null);
  };

  const nextMonth = () => {
    if (viewMonth === 12) { setViewMonth(1); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
    setSelectedDate(null);
  };

  // Build calendar grid
  const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const todayStr = fmt(now.getFullYear(), now.getMonth() + 1, now.getDate());

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const getDotColor = (dateStr) => {
    const d = calendarData[dateStr];
    if (!d || d.total === 0) return null;
    const presentPct = d.total ? d.Present / d.total : 0;
    if (presentPct >= 0.9) return "bg-emerald-500";
    if (presentPct >= 0.7) return "bg-amber-400";
    return "bg-red-400";
  };

  // Summary for selected date
  const summary = selectedDate && calendarData[selectedDate]
    ? calendarData[selectedDate]
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full" />
                <h2 className="text-xl font-bold text-slate-800">Attendance Calendar</h2>
              </div>
              <p className="text-sm text-slate-500 pl-3">View and manage attendance by date</p>
            </div>
            {/* Filters */}
            <div className="flex gap-2">
              <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setSelectedDate(null); }} className="select-field w-32 text-xs">
                <option value="">All Classes</option>
                {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={sectionFilter} onChange={(e) => { setSectionFilter(e.target.value); setSelectedDate(null); }} className="select-field w-32 text-xs">
                <option value="">All Sections</option>
                {sectionOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Calendar ── */}
          <div className="flex-1">
            <div className="card">
              {/* Month nav */}
              <div className="flex items-center justify-between mb-6">
                <button onClick={prevMonth}
                  className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600 transition-all">
                  <HiChevronLeft className="text-lg" />
                </button>
                <div className="text-center">
                  <h3 className="text-base font-bold text-slate-800">{MONTHS[viewMonth - 1]}</h3>
                  <p className="text-xs text-slate-400 font-medium">{viewYear}</p>
                </div>
                <button onClick={nextMonth}
                  className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600 transition-all">
                  <HiChevronRight className="text-lg" />
                </button>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 mb-2">
                {DAYS.map((d) => (
                  <div key={d} className="text-center text-[11px] font-semibold text-slate-400 uppercase py-1">{d}</div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {cells.map((day, i) => {
                  if (!day) return <div key={`empty-${i}`} />;
                  const dateStr = fmt(viewYear, viewMonth, day);
                  const data = calendarData[dateStr];
                  const isToday = dateStr === todayStr;
                  const isSelected = dateStr === selectedDate;
                  const dotColor = getDotColor(dateStr);
                  const isFuture = dateStr > todayStr;

                  return (
                    <button
                      key={dateStr}
                      onClick={() => !isFuture && handleDateClick(dateStr)}
                      disabled={isFuture}
                      className={`
                        relative flex flex-col items-center justify-center rounded-xl py-2 px-1 transition-all duration-150 min-h-[52px]
                        ${isFuture ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
                        ${isSelected
                          ? "bg-primary-500 shadow-md"
                          : isToday
                          ? "bg-primary-50 border-2 border-primary-400"
                          : data
                          ? "bg-slate-50 hover:bg-slate-100 border border-slate-100"
                          : "hover:bg-slate-50"}
                      `}
                    >
                      <span className={`text-sm font-bold leading-none ${isSelected ? "text-white" : isToday ? "text-primary-600" : "text-slate-700"}`}>
                        {day}
                      </span>

                      {/* Dot indicator */}
                      {dotColor && (
                        <div className="flex gap-0.5 mt-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white/80" : dotColor}`} />
                        </div>
                      )}

                      {/* Mini stats on hover / selected */}
                      {data && isSelected && (
                        <div className="flex gap-1 mt-1">
                          <span className="text-[9px] text-white/80 font-semibold">{data.Present}P</span>
                          <span className="text-[9px] text-white/60">·</span>
                          <span className="text-[9px] text-white/80 font-semibold">{data.Absent}A</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex items-center gap-4 mt-5 pt-4 border-t border-slate-100">
                <span className="text-[11px] text-slate-400 font-medium">Legend:</span>
                {[
                  { color: "bg-emerald-500", label: "≥90% Present" },
                  { color: "bg-amber-400", label: "70–90%" },
                  { color: "bg-red-400", label: "<70%" },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                    <span className="text-[11px] text-slate-500">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Day Detail Panel ── */}
          <div className="lg:w-80">
            {!selectedDate ? (
              <div className="card flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
                  <HiCalendar className="text-3xl text-blue-400" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Select a Date</p>
                <p className="text-xs text-slate-400 mt-1">Click any past date to view attendance details</p>
              </div>
            ) : (
              <div className="card space-y-4 animate-slide-up">
                {/* Date header */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">
                      {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long" })}
                    </p>
                    <h4 className="text-base font-bold text-slate-800">
                      {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </h4>
                  </div>
                  {/* Go to Attendance button */}
                  <button
                    onClick={() => onNavigateToAttendance(selectedDate)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary-50 text-primary-700 border border-primary-200 text-xs font-semibold hover:bg-primary-500 hover:text-white hover:border-primary-500 transition-all"
                  >
                    <HiAcademicCap className="text-sm" />
                    {selectedDate === todayStr ? "Mark" : "Edit"}
                  </button>
                </div>

                {/* Summary stats */}
                {summary ? (
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Total", value: summary.total, color: "bg-blue-500", textColor: "text-blue-700", bg: "bg-blue-50", ring: "ring-blue-400", icon: HiUsers, filter: "All" },
                      { label: "Present", value: summary.Present, color: "bg-emerald-500", textColor: "text-emerald-700", bg: "bg-emerald-50", ring: "ring-emerald-400", icon: HiCheckCircle, filter: "Present" },
                      { label: "Absent", value: summary.Absent, color: "bg-red-500", textColor: "text-red-700", bg: "bg-red-50", ring: "ring-red-400", icon: HiXCircle, filter: "Absent" },
                      { label: "Late", value: summary.Late, color: "bg-amber-500", textColor: "text-amber-700", bg: "bg-amber-50", ring: "ring-amber-400", icon: HiClock, filter: "Late" },
                    ].map(({ label, value, textColor, bg, ring, icon: Icon, filter }) => {
                      const isActive = statusFilter === filter;
                      return (
                        <div 
                          key={label}
                          onClick={() => setStatusFilter(filter)}
                          className={`${bg} rounded-xl p-2 text-center cursor-pointer transition-all duration-200 ${isActive ? `ring-2 ring-offset-2 ${ring} scale-105 shadow-md` : "opacity-60 hover:opacity-100"}`}
                        >
                          <Icon className={`${textColor} text-lg mx-auto mb-1`} />
                          <p className={`text-base font-bold ${textColor}`}>{value}</p>
                          <p className={`text-[9px] font-bold ${textColor} opacity-80 uppercase tracking-wider`}>{label}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-xl p-4 text-center">
                    <HiUsers className="text-2xl text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-medium">No attendance saved for this date</p>
                    <button
                      onClick={() => onNavigateToAttendance(selectedDate)}
                      className="mt-3 text-xs text-primary-600 font-semibold hover:underline"
                    >
                      Click to mark attendance →
                    </button>
                  </div>
                )}

                {/* Student list */}
                {loadingDay ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : dayAttendance.length > 0 ? (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1 mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {statusFilter === "All" ? "All" : statusFilter} Students
                      </p>
                      <span className="text-xs font-bold text-slate-400">
                        {dayAttendance.filter(a => statusFilter === "All" || a.status === statusFilter).length}
                      </span>
                    </div>
                    {dayAttendance.filter(att => statusFilter === "All" || att.status === statusFilter).length > 0 ? (
                      dayAttendance.filter(att => statusFilter === "All" || att.status === statusFilter).map((att) => {
                      const statusColors = {
                        Present: "bg-emerald-100 text-emerald-700",
                        Absent: "bg-red-100 text-red-700",
                        Late: "bg-amber-100 text-amber-700",
                      };
                      return (
                        <div key={att._id} className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600">
                              {(att.studentName || "?").charAt(0)}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-slate-700 leading-tight">{att.studentName}</p>
                              <p className="text-[10px] text-slate-400">{att.rollNumber}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[att.status] || "bg-slate-100 text-slate-500"}`}>
                            {att.status}
                          </span>
                        </div>
                      );
                      })
                    ) : (
                      <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <p className="text-xs text-slate-400 font-medium">No {statusFilter.toLowerCase()} students</p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
