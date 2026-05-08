import React, { useState } from "react";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import AttendancePage from "./pages/AttendancePage";
import StudentsPage from "./pages/StudentsPage";
import CalendarPage from "./pages/CalendarPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  const [activePage, setActivePage] = useState("attendance");
  // Allow CalendarPage to navigate to Attendance with a pre-selected date
  const [preSelectedDate, setPreSelectedDate] = useState(null);

  const handleNavigateToAttendance = (date) => {
    setPreSelectedDate(date);
    setActivePage("attendance");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: "13px",
            fontWeight: "600",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      {activePage === "attendance" && (
        <AttendancePage
          preSelectedDate={preSelectedDate}
          onDateUsed={() => setPreSelectedDate(null)}
        />
      )}
      {activePage === "students" && <StudentsPage />}
      {activePage === "calendar" && (
        <CalendarPage onNavigateToAttendance={handleNavigateToAttendance} />
      )}
      {activePage === "settings" && <SettingsPage />}
    </div>
  );
}

export default App;
