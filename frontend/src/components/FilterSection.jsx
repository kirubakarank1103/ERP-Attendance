import React from "react";
import { HiChevronDown, HiCalendar, HiAcademicCap } from "react-icons/hi";

const FilterSection = ({ filters, setFilters, classOptions, sectionOptions }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="card animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Title */}
        <div className="flex items-center gap-2 mr-2 shrink-0">
          <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
            <HiAcademicCap className="text-primary-600 text-base" />
          </div>
          <span className="text-sm font-semibold text-slate-700">Filters</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          {/* Date Picker */}
          <div className="relative flex-1">
            <HiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleChange}
              className="input-field pl-9"
            />
          </div>

          {/* Class Dropdown */}
          <div className="relative flex-1">
            <select
              name="class"
              value={filters.class}
              onChange={handleChange}
              className="select-field pr-9"
            >
              <option value="">All Classes</option>
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
            <HiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Section Dropdown */}
          <div className="relative flex-1">
            <select
              name="section"
              value={filters.section}
              onChange={handleChange}
              className="select-field pr-9"
            >
              <option value="">All Sections</option>
              {sectionOptions.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
            <HiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterSection;
