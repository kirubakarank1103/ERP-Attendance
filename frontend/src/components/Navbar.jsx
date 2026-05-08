import React from "react";
import { HiAcademicCap, HiBell, HiUser, HiClipboardList, HiUsers, HiCalendar, HiCog } from "react-icons/hi";

const Navbar = ({ activePage, setActivePage }) => {
  const tabs = [
    { id: "attendance", label: "Attendance", icon: HiClipboardList },
    { id: "students",   label: "Students",   icon: HiUsers },
    { id: "settings",   label: "Class",      icon: HiCog },
    { id: "calendar",   label: "Calendar",   icon: HiCalendar },
  ];

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-16">

          {/* Center Nav Tabs */}
          <div className="flex items-center gap-1 bg-slate-50 rounded-xl p-1 border border-slate-100">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActivePage(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
                  ${activePage === id
                    ? "bg-white text-primary-600 shadow-sm border border-slate-100"
                    : "text-slate-500 hover:text-slate-700 hover:bg-white/60"
                  }`}
              >
                <Icon className="text-sm" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
