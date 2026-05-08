import React from "react";
import { HiSearch, HiX } from "react-icons/hi";

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="relative flex-1">
      <HiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name or roll number..."
        className="input-field pl-10 pr-10"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <HiX className="text-base" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
