import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { HiPlus, HiTrash, HiCog } from "react-icons/hi";
import { studentAPI, settingsAPI } from "../utils/api";

const SettingsPage = () => {
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [newClass, setNewClass] = useState("");
  const [newSection, setNewSection] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await studentAPI.getFilters();
      setClasses(res.data.data.classes);
      setSections(res.data.data.sections);
    } catch (err) {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClass.trim()) return;
    try {
      const res = await settingsAPI.addClass(newClass.trim());
      setClasses(res.data.data);
      setNewClass("");
      toast.success(`Class ${newClass} added`);
    } catch (err) {
      toast.error(err.message || "Failed to add class");
    }
  };

  const handleDeleteClass = async (name) => {
    try {
      const res = await settingsAPI.deleteClass(name);
      setClasses(res.data.data);
      toast.success(`Class ${name} removed`);
    } catch (err) {
      toast.error(err.message || "Failed to delete class");
    }
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!newSection.trim()) return;
    try {
      const res = await settingsAPI.addSection(newSection.trim().toUpperCase());
      setSections(res.data.data);
      setNewSection("");
      toast.success(`Section ${newSection.toUpperCase()} added`);
    } catch (err) {
      toast.error(err.message || "Failed to add section");
    }
  };

  const handleDeleteSection = async (name) => {
    try {
      const res = await settingsAPI.deleteSection(name);
      setSections(res.data.data);
      toast.success(`Section ${name} removed`);
    } catch (err) {
      toast.error(err.message || "Failed to delete section");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4 min-h-[50vh]">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-primary-100" />
          <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full" />
            <h2 className="text-xl font-bold text-slate-800">Class</h2>
          </div>
          <p className="text-sm text-slate-500 pl-3">Manage classes and sections defaults</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Classes Settings */}
          <div className="card">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
                <HiCog className="text-sm" />
              </span>
              Manage Classes
            </h3>
            
            <form onSubmit={handleAddClass} className="flex gap-2 mb-6">
              <input
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                placeholder="e.g. 10 or X"
                className="input-field flex-1"
              />
              <button type="submit" disabled={!newClass.trim()}
                className="px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 transition-colors flex items-center gap-1">
                <HiPlus /> Add
              </button>
            </form>

            <div className="space-y-2">
              {classes.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No classes added yet.</p>
              ) : (
                classes.map((cls) => (
                  <div key={cls} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-violet-200 transition-colors">
                    <span className="text-sm font-semibold text-slate-700">{cls}</span>
                    <button onClick={() => handleDeleteClass(cls)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <HiTrash />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sections Settings */}
          <div className="card">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <HiCog className="text-sm" />
              </span>
              Manage Sections
            </h3>
            
            <form onSubmit={handleAddSection} className="flex gap-2 mb-6">
              <input
                value={newSection}
                onChange={(e) => setNewSection(e.target.value)}
                placeholder="e.g. A"
                maxLength={2}
                className="input-field flex-1 uppercase"
              />
              <button type="submit" disabled={!newSection.trim()}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-1">
                <HiPlus /> Add
              </button>
            </form>

            <div className="space-y-2">
              {sections.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No sections added yet.</p>
              ) : (
                sections.map((sec) => (
                  <div key={sec} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-emerald-200 transition-colors">
                    <span className="text-sm font-semibold text-slate-700">{sec}</span>
                    <button onClick={() => handleDeleteSection(sec)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <HiTrash />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
