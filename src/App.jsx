
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/useAuth";
import ProtectedRoute from "./components/common/ProtectedRoute";

// Public Pages
import LandingPage from "./pages/public/LandingPage";

// Authentication
import Login from "./pages/auth/Login";

// Mahasiswa
import Dashboard from "./pages/student/Dashboard";
import CreateReport from "./pages/student/CreateReport";
import ReportList from "./pages/student/ReportList";
import ReportDetail from "./pages/student/ReportDetail";
import Notifications from "./pages/student/Notifications";
import Profile from "./pages/student/Profile";

// Admin
import AdminDashboard from "./pages/admin/Dashboard";
import ReportManagement from "./pages/admin/ReportManagement";
import UserManagement from "./pages/admin/UserManagement";
import StatistikLaporan from "./pages/admin/StatistikLaporan";

// Petugas
import StaffDashboard from "./pages/staff/Dashboard";
import ReportProcess from "./pages/staff/ReportProcess";
import RepairHistory from "./pages/staff/RepairHistory";
import StaffNotifications from "./pages/staff/Notifications";
import StaffProfile from "./pages/staff/Profile";

function App() {
  const { user, isAuthenticated } = useAuth();

  const dashboardByRole = {
    MAHASISWA: "/mahasiswa/dashboard",
    PETUGAS: "/petugas/dashboard",
    ADMIN: "/admin/dashboard",
  };

  const defaultRoute = isAuthenticated
    ? dashboardByRole[user?.role] || "/login"
    : "/";

  return (
    <Routes>
      {/* PUBLIC */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <LandingPage />
          )
        }
      />

      {/* AUTHENTICATION */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <Login />
          )
        }
      />

      {/* MAHASISWA */}
      <Route
        path="/mahasiswa/dashboard"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mahasiswa/laporan/buat"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <CreateReport />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mahasiswa/laporan"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <ReportList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mahasiswa/laporan/:id"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <ReportDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mahasiswa/notifikasi"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <Notifications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mahasiswa/profil"
        element={
          <ProtectedRoute allowedRoles={["MAHASISWA"]}>
            <Profile />
          </ProtectedRoute>
        }
      />

      {/* ADMIN */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/laporan"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <ReportManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/pengguna"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <UserManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/statistik"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <StatistikLaporan />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/notifikasi"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <StaffNotifications role="ADMIN" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/profil"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <StaffProfile role="ADMIN" />
          </ProtectedRoute>
        }
      />

      {/* PETUGAS */}
      <Route
        path="/petugas/dashboard"
        element={
          <ProtectedRoute allowedRoles={["PETUGAS"]}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/petugas/laporan"
        element={
          <ProtectedRoute allowedRoles={["PETUGAS"]}>
            <ReportProcess />
          </ProtectedRoute>
        }
      />

      <Route
        path="/petugas/riwayat"
        element={
          <ProtectedRoute allowedRoles={["PETUGAS"]}>
            <RepairHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/petugas/notifikasi"
        element={
          <ProtectedRoute allowedRoles={["PETUGAS"]}>
            <StaffNotifications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/petugas/profil"
        element={
          <ProtectedRoute allowedRoles={["PETUGAS"]}>
            <StaffProfile />
          </ProtectedRoute>
        }
      />

      {/* ROUTE TIDAK DITEMUKAN */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? defaultRoute : "/"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
