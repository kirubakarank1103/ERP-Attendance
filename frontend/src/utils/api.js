import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
API.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";
    return Promise.reject({ ...error, message });
  }
);

// Student APIs
export const studentAPI = {
  getAll: (params) => API.get("/students", { params }),
  getById: (id) => API.get(`/students/${id}`),
  create: (data) => API.post("/students", data),
  update: (id, data) => API.put(`/students/${id}`, data),
  delete: (id) => API.delete(`/students/${id}`),
  getFilters: () => API.get("/students/classes-sections"), // ✅ Fixed
  seed: () => API.post("/students/seed"),
  clearAll: () => API.delete("/students/clear-all"),
};

// Attendance APIs
export const attendanceAPI = {
  getAll: (params) => API.get("/attendance", { params }),
  getSummary: (params) => API.get("/attendance/summary", { params }),
  getCalendar: (params) => API.get("/attendance/calendar", { params }),
  save: (data) => API.post("/attendance", data),
  saveBulk: (records) => API.post("/attendance/bulk", { attendanceRecords: records }),
  update: (id, data) => API.put(`/attendance/${id}`, data),
};

// Settings APIs
export const settingsAPI = {
  addClass: (name) => API.post("/settings/classes", { name }),
  deleteClass: (name) => API.delete(`/settings/classes/${name}`),
  addSection: (name) => API.post("/settings/sections", { name }),
  deleteSection: (name) => API.delete(`/settings/sections/${name}`),
};

export default API;
