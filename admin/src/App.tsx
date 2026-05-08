import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from 'react-redux';
import { Toaster } from "sonner";
import { useDispatch } from 'react-redux';

// Import components
import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Department from "./pages/Department";
import Programme from "./pages/Programme";
import Course from "./pages/Course";
import Hostel from "./pages/Hostel";
import Wardens from "./pages/Wardens";
import { Timetable } from "./pages/TimeTable";
import { StaffAttendance } from "./pages/staff/StaffAttendance";
import AcademicCalendar from "./pages/campus/AcademicCalendar";
import NominalRoll from "./pages/NominalRoll";
import { StaffTimetable } from "./pages/staff/StaffTimetable";
import ExamSchedule from "./pages/exam/ExamSchedule";
import Invigilation from "./pages/exam/Invigilation";
import MDashboard from "./pages/mentor/Mentorship-Dashboard";
import AssignedStaffMembers from "./pages/mentor/Mentorship-AssignedStaffMembers";
import DepartmentMentorshipReport from "./pages/mentor/Mentorship-DepartmentMentorshipReport";
import MenteeDetailsReport from "./pages/mentor/Mentorship-MenteeDetailsReport";
import MentoringFormActivities from "./pages/mentor/Mentorship-MentoringFormActivitites";
import RegisterMentee from "./pages/mentor/Mentorship-RegisterMentee";
import StudentMentoringSystem from "./pages/mentor/Mentorship-StudentMentoringSystem";
import TimetableSettings from "./pages/settings/TimetableSettings";
import StudentAttendanceSettings from "./pages/settings/StudentAttendanceSettings";
import DailyReportPage from "./pages/settings/DailyReportPage";
import StaffManagement from "./pages/staff/StaffManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import { initializeAuth } from './features/auth/loginSlice';
import { store } from './lib/store';
import LoginPage from './pages/auth/Login';
import Partfiveclub from './pages/academics/Partfiveclub';
import { fetchStaff } from './features/staff/staffSlice';
import { useAppDispatch } from './lib/hooks';
import StudentManagement from './pages/student/StudentManagement';

// Component to initialize auth
const AuthInitializer = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  return null;
};


function AppContent() {

  const dispatch = useAppDispatch();


  useEffect(() => {
    dispatch(fetchStaff());
  }, [dispatch]);

  return (
    <BrowserRouter basename="/admin">
      <AuthInitializer />
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/departments" element={<Department />} />
            <Route path="/programmes" element={<Programme />} />
            <Route path='/courses' element={<Course />} />
            <Route path='/exam/schedule' element={<ExamSchedule />} />
            <Route path='/exam/duty' element={<Invigilation />} />
            <Route path='/hostel' element={<Hostel />} />
            <Route path='/hostelwardens' element={<Wardens />} />
            <Route path='/student/nominal_list' element={<NominalRoll />} />
            <Route path='/calender' element={<AcademicCalendar />} />
            <Route path='/time_table' element={<Timetable />} />
            <Route path='/staff/attendance' element={<StaffAttendance />} />
            <Route path='/staff/timetable' element={<StaffTimetable />} />
            <Route path='/mentor/dashboard' element={<MDashboard />} />
            <Route path='/mentor/register' element={<RegisterMentee />} />
            <Route path='/mentor/assign' element={<AssignedStaffMembers />} />
            <Route path='/mentor/form' element={<MentoringFormActivities />} />
            <Route path='/mentor/reports/mentee-details' element={<MenteeDetailsReport />} />
            <Route path='/mentor/reports/department' element={<DepartmentMentorshipReport />} />
            <Route path='/mentor/reports/student-system' element={<StudentMentoringSystem />} />
            <Route path='/settings/timetable/' element={<TimetableSettings />} />
            <Route path='/settings/student-attendance/' element={<StudentAttendanceSettings />} />
            <Route path='/settings/daily-report/' element={<DailyReportPage />} />
            <Route path='/staff/create' element={<StaffManagement />} />
            <Route path='/academic/partfive' element={<Partfiveclub />} />
            <Route path='/student/management' element={<StudentManagement />} />
          </Route>
        </Route>

        {/* Redirect to login for any unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toaster />
    </BrowserRouter>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;