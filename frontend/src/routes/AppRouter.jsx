import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import InventoryPage from "../pages/InventoryPage";
import ProfilePage from "../pages/ProfilePage";
import DoctorAppointmentsPage from "../pages/doctor/DoctorAppointmentsPage";
import DoctorLabOrdersPage from "../pages/doctor/DoctorLabOrdersPage";
import DoctorPrescriptionsPage from "../pages/doctor/DoctorPrescriptionsPage";
import DoctorRecordsPage from "../pages/doctor/DoctorRecordsPage";
import AdminDashboard from "../pages/dashboards/AdminDashboard";
import DoctorDashboard from "../pages/dashboards/DoctorDashboard";
import LabTechDashboard from "../pages/dashboards/LabTechDashboard";
import PatientDashboard from "../pages/dashboards/PatientDashboard";
import ReceptionistDashboard from "../pages/dashboards/ReceptionistDashboard";
import LabTechResultsPage from "../pages/lab/LabTechResultsPage";
import LabTechTestsPage from "../pages/lab/LabTechTestsPage";
import PatientAppointmentsPage from "../pages/patient/PatientAppointmentsPage";
import PatientBillsPage from "../pages/patient/PatientBillsPage";
import PatientRecordsPage from "../pages/patient/PatientRecordsPage";
import ReceptionistAppointmentsPage from "../pages/receptionist/ReceptionistAppointmentsPage";
import ReceptionistBillingPage from "../pages/receptionist/ReceptionistBillingPage";
import ReceptionistDispensePage from "../pages/receptionist/ReceptionistDispensePage";
import { getStoredUser, isAuthenticated } from "../utils/auth";
import { rolePaths } from "../utils/roleMap";

function HomeRedirect() {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();
  return <Navigate to={rolePaths[user?.role_name] || "/login"} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedRoute allowedRoles={["Admin", "Receptionist"]}>
            <InventoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/appointments"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/prescriptions"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorPrescriptionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/lab-orders"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorLabOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/records"
        element={
          <ProtectedRoute allowedRoles={["Doctor"]}>
            <DoctorRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/appointments"
        element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/records"
        element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/bills"
        element={
          <ProtectedRoute allowedRoles={["Patient"]}>
            <PatientBillsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lab-tech"
        element={
          <ProtectedRoute allowedRoles={["Lab Tech"]}>
            <LabTechDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lab-tech/tests"
        element={
          <ProtectedRoute allowedRoles={["Lab Tech"]}>
            <LabTechTestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/lab-tech/results"
        element={
          <ProtectedRoute allowedRoles={["Lab Tech"]}>
            <LabTechResultsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist"
        element={
          <ProtectedRoute allowedRoles={["Receptionist"]}>
            <ReceptionistDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/appointments"
        element={
          <ProtectedRoute allowedRoles={["Receptionist"]}>
            <ReceptionistAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/billing"
        element={
          <ProtectedRoute allowedRoles={["Receptionist"]}>
            <ReceptionistBillingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist/dispense"
        element={
          <ProtectedRoute allowedRoles={["Receptionist"]}>
            <ReceptionistDispensePage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
