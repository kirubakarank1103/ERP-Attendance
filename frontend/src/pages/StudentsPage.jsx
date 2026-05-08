import React, { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  HiUsers,
  HiPlus,
  HiPencil,
  HiTrash,
  HiX,
  HiCheck,
  HiSearch,
  HiAcademicCap,
  HiExclamationCircle,
  HiDatabase,
} from "react-icons/hi";
import { studentAPI } from "../utils/api";

// ─── Modal Component ─────────────────────────────────────────────────────────
const StudentModal = ({ mode, student, onClose, onSave, classOptions, sectionOptions }) => {
  const [form, setForm] = useState({
    rollNumber: student?.rollNumber || "",
    studentName: student?.studentName || "",
    class: student?.class || "",
    section: student?.section || "",
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.rollNumber.trim()) e.rollNumber = "Roll number required";
    if (!form.studentName.trim()) e.studentName = "Student name required";
    if (!form.class) e.class = "Class required";
    if (!form.section) e.section = "Section required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setErrors((p) => ({ ...p, [e.target.name]: "" }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
              {mode === "add" ? <HiPlus className="text-white text-lg" /> : <HiPencil className="text-white text-lg" />}
            </div>
            <h3 className="text-white font-bold text-base">
              {mode === "add" ? "Add New Student" : "Edit Student"}
            </h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors">
            <HiX className="text-white" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Student Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Student Name</label>
            <input
              name="studentName"
              value={form.studentName}
              onChange={handleChange}
              placeholder="e.g. Aarav Kumar"
              className={`input-field ${errors.studentName ? "border-red-400 focus:ring-red-300" : ""}`}
            />
            {errors.studentName && <p className="text-xs text-red-500 mt-1">{errors.studentName}</p>}
          </div>

          {/* Roll Number */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Roll Number</label>
            <input
              name="rollNumber"
              value={form.rollNumber}
              onChange={handleChange}
              placeholder="e.g. 10A06"
              className={`input-field ${errors.rollNumber ? "border-red-400 focus:ring-red-300" : ""}`}
            />
            {errors.rollNumber && <p className="text-xs text-red-500 mt-1">{errors.rollNumber}</p>}
          </div>

          {/* Class & Section */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Class</label>
              <input
                type="text"
                name="class"
                list="class-options"
                value={form.class}
                onChange={handleChange}
                placeholder="Select or Type"
                autoComplete="off"
                className={`input-field ${errors.class ? "border-red-400 focus:ring-red-300" : ""}`}
              />
              <datalist id="class-options">
                {classOptions.map((c) => <option key={c} value={c} />)}
              </datalist>
              {errors.class && <p className="text-xs text-red-500 mt-1">{errors.class}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Section</label>
              <input
                type="text"
                name="section"
                list="section-options"
                value={form.section}
                onChange={handleChange}
                placeholder="Select or Type"
                autoComplete="off"
                className={`input-field ${errors.section ? "border-red-400 focus:ring-red-300" : ""}`}
              />
              <datalist id="section-options">
                {sectionOptions.map((s) => <option key={s} value={s} />)}
              </datalist>
              {errors.section && <p className="text-xs text-red-500 mt-1">{errors.section}</p>}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white text-sm font-bold hover:from-primary-600 hover:to-primary-800 transition-all shadow-md disabled:opacity-60 flex items-center justify-center gap-2">
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <HiCheck />
              )}
              {saving ? "Saving..." : mode === "add" ? "Add Student" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────
const DeleteModal = ({ student, onClose, onConfirm }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-slide-up p-6 text-center">
        <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <HiExclamationCircle className="text-red-500 text-3xl" />
        </div>
        <h3 className="text-slate-800 font-bold text-base mb-1">Delete Student?</h3>
        <p className="text-slate-500 text-sm mb-1">
          <span className="font-semibold text-slate-700">{student.studentName}</span> — Roll No. {student.rollNumber}
        </p>
        <p className="text-slate-400 text-xs mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleDelete} disabled={deleting}
            className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {deleting ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <HiTrash />}
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Students Page ───────────────────────────────────────────────────────
const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (classFilter) params.class = classFilter;
      if (sectionFilter) params.section = sectionFilter;
      if (search) params.search = search;
      const res = await studentAPI.getAll(params);
      setStudents(res.data.data || []);
    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [classFilter, sectionFilter, search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    studentAPI.getFilters().then((res) => {
      setClassOptions(res.data.data.classes || []);
      setSectionOptions(res.data.data.sections || []);
    }).catch(() => {});
  }, []);

  const handleAdd = async (form) => {
    await studentAPI.create(form);
    toast.success("Student added successfully! 🎉");
    fetchAll();
    const res = await studentAPI.getFilters();
    setClassOptions(res.data.data.classes || []);
    setSectionOptions(res.data.data.sections || []);
  };

  const handleEdit = async (form) => {
    await studentAPI.update(modal.student._id, form);
    toast.success("Student updated successfully!");
    fetchAll();
  };

  const handleDelete = async () => {
    await studentAPI.delete(deleteTarget._id);
    toast.success(`${deleteTarget.studentName} deleted`);
    fetchAll();
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await studentAPI.seed();
      toast.success("Sample students loaded!");
      fetchAll();
      const res = await studentAPI.getFilters();
      setClassOptions(res.data.data.classes || []);
      setSectionOptions(res.data.data.sections || []);
    } catch {
      toast.error("Failed to seed");
    } finally {
      setSeeding(false);
    }
  };

  const handleClearAll = async () => {
    try {
      await studentAPI.clearAll();
      toast.success("All students & attendance records cleared!");
      setStudents([]);
      setClassOptions([]);
      setSectionOptions([]);
      setShowClearConfirm(false);
    } catch {
      toast.error("Failed to clear data");
    }
  };


  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-6 bg-gradient-to-b from-violet-500 to-violet-700 rounded-full" />
                <h2 className="text-xl font-bold text-slate-800">Student Management</h2>
              </div>
              <p className="text-sm text-slate-500 pl-3">Add, edit, and manage all students</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm font-semibold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
              >
                <HiTrash className="text-base" />
                Clear All
              </button>
              <button onClick={() => setModal({ mode: "add" })}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white text-sm font-bold hover:from-primary-600 hover:to-primary-800 shadow-md transition-all">
                <HiPlus className="text-base" />
                Add Student
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Students", value: students.length, color: "from-primary-500 to-primary-700" },
            { label: "Classes", value: classOptions.length || [...new Set(students.map(s => s.class))].length, color: "from-violet-500 to-violet-700" },
            { label: "Sections", value: sectionOptions.length || [...new Set(students.map(s => s.section))].length, color: "from-emerald-500 to-emerald-700" },
          ].map((stat, i) => (
            <div key={i} className={`bg-gradient-to-br ${stat.color} rounded-2xl p-4 text-white shadow-card relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-white/10 -translate-y-6 translate-x-6" />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs font-medium text-white/80 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filters & Search */}
        <div className="card !py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or roll number..."
                className="input-field pl-9"
              />
            </div>
            {/* Class */}
            <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="select-field sm:w-36">
              <option value="">All Classes</option>
              {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {/* Section */}
            <select value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)} className="select-field sm:w-36">
              <option value="">All Sections</option>
              {sectionOptions.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="card !p-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <HiUsers className="text-violet-500 text-lg" />
              <h3 className="text-sm font-bold text-slate-800">Students</h3>
              <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-bold rounded-full">{students.length}</span>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-primary-100" />
                <div className="absolute inset-0 rounded-full border-4 border-primary-500 border-t-transparent animate-spin" />
              </div>
              <p className="text-sm text-slate-500 font-medium">Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center">
                <HiUsers className="text-4xl text-slate-300" />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold text-slate-700">No Students Found</p>
                <p className="text-sm text-slate-400 mt-1">Add students or load sample data to get started.</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-3 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-wider w-10">#</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Roll No.</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Student Name</th>
                    <th className="px-4 py-3 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Class</th>
                    <th className="px-4 py-3 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Section</th>
                    <th className="px-4 py-3 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {students.map((student, index) => (
                    <tr key={student._id} className="table-row animate-fade-in group">
                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-slate-400 font-medium">{index + 1}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center justify-center w-16 h-7 bg-violet-50 text-violet-700 text-xs font-bold rounded-lg border border-violet-100">
                          {student.rollNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-100 to-violet-200 flex items-center justify-center text-xs font-bold text-violet-700 shrink-0">
                            {student.studentName.charAt(0).toUpperCase()}
                          </div>
                          <p className="text-sm font-semibold text-slate-800">{student.studentName}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-1 bg-primary-50 text-primary-700 text-xs font-bold rounded-lg">{student.class}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg">{student.section}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setModal({ mode: "edit", student })}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all"
                          >
                            <HiPencil className="text-sm" />
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(student)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
                          >
                            <HiTrash className="text-sm" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {modal && (
        <StudentModal
          mode={modal.mode}
          student={modal.student}
          onClose={() => setModal(null)}
          onSave={modal.mode === "add" ? handleAdd : handleEdit}
          classOptions={classOptions}
          sectionOptions={sectionOptions}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          student={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}

      {/* Clear All Confirmation */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center mb-4 mx-auto">
              <HiExclamationCircle className="text-2xl text-red-500" />
            </div>
            <h3 className="text-slate-800 font-bold text-base mb-1 text-center">Clear All Data?</h3>
            <p className="text-slate-500 text-sm text-center mb-1">
              This will permanently remove <span className="font-semibold text-slate-700">all students</span> and their attendance records.
            </p>
            <p className="text-slate-400 text-xs text-center mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
              >
                <HiTrash />
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsPage;
