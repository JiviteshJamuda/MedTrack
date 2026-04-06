import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import AdminDashboard from "../pages/dashboards/AdminDashboard";
import DoctorDashboard from "../pages/dashboards/DoctorDashboard";
import LabTechDashboard from "../pages/dashboards/LabTechDashboard";
import PatientDashboard from "../pages/dashboards/PatientDashboard";
import ReceptionistDashboard from "../pages/dashboards/ReceptionistDashboard";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/doctor" element={<DoctorDashboard />} />
      <Route path="/patient" element={<PatientDashboard />} />
      <Route path="/lab-tech" element={<LabTechDashboard />} />
      <Route path="/receptionist" element={<ReceptionistDashboard />} />
    </Routes>
  );
}
