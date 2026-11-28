
import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/UserProfile/Dashboard";

import AdminLogin from "./pages/Admin/AdminLogin";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminReferrals from "./pages/Admin/AdminReferrals";
import AdminUsers from "./pages/Admin/AdminUsers";
import AdminUserDetails from "./pages/Admin/AdminUserDetails";
import AdminWithdrawals from "./pages/Admin/AdminWithdrawals";
import AdminWallet from "./pages/Admin/AdminWallet";
import AdminLevels from "./pages/Admin/AdminLevels";
import AdminAchievements from "./pages/Admin/AdminAchievements";
import AdminLogs from "./pages/Admin/AdminLogs";



function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(sessionStorage.getItem("token"))
  );

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(
    Boolean(sessionStorage.getItem("adminToken"))
  );

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  const handleAdminLogin = () => {
    setIsAdminAuthenticated(true);
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminInfo");
    setIsAdminAuthenticated(false);
  };

  return (
    <Routes>
      {/* User Authentication */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/user-profile" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/user-profile" replace />
          ) : (
            <Register onRegister={handleLogin} />
          )
        }
      />

      {/* User Dashboard */}
      <Route
        path="/user-profile"
        element={
          isAuthenticated ? (
            <Dashboard onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Admin Login */}
      <Route
        path="/admin/login"
        element={
          isAdminAuthenticated ? (
            <Navigate to="/admin/dashboard" replace />
          ) : (
            <AdminLogin onLogin={handleAdminLogin} />
          )
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          isAdminAuthenticated ? (
            <AdminDashboard onLogout={handleAdminLogout} />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      {/* Admin Referral Management */}
      <Route
        path="/admin/referrals"
        element={
          isAdminAuthenticated ? (
            <AdminReferrals />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      {/* Admin User Management */}
      <Route
        path="/admin/users"
        element={
          isAdminAuthenticated ? (
            <AdminUsers />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      {/* Admin User Details */}
      <Route
        path="/admin/users/:userId"
        element={
          isAdminAuthenticated ? (
            <AdminUserDetails />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />

      {/* Admin Withdrawal Management */}
<Route
  path="/admin/withdrawals"
  element={
    isAdminAuthenticated ? (
      <AdminWithdrawals />
    ) : (
      <Navigate to="/admin/login" replace />
    )
  }
/>
 <Route
  path="/admin/wallet"
  element={
    isAdminAuthenticated ? (
      <AdminWallet />
    ) : (
      <Navigate to="/admin/login" replace />
    )
  }
/>

    <Route
  path="/admin/levels"
  element={
    isAdminAuthenticated ? (
      <AdminLevels />
    ) : (
      <Navigate to="/admin/login" replace />
    )
  }
/>
    <Route
  path="/admin/achievements"
  element={
    isAdminAuthenticated
      ? <AdminAchievements />
      : <Navigate to="/admin/login" replace />
  }
/>
      <Route
  path="/admin/logs"
  element={
    isAdminAuthenticated
      ? <AdminLogs />
      : <Navigate to="/admin/login" replace />
  }
/>


      {/* Default Routes */}
      <Route
        path="/"
        element={<Navigate to="/user-profile" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;
