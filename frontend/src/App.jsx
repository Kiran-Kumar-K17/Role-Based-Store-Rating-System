import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import AdminDashboard from "./components/Admin/AdminDashboard";
import UserDashboard from "./components/User/UserDashboard";
import OwnerDashboard from "./components/StoreOwner/OwnerDashboard";
import PrivateRoute from "./components/Common/PrivateRoute";
import "./App.css";

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/admin/*"
          element={
            <PrivateRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/user/*"
          element={
            <PrivateRoute allowedRoles={["USER"]}>
              <UserDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/owner/*"
          element={
            <PrivateRoute allowedRoles={["STORE_OWNER"]}>
              <OwnerDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/"
          element={
            !user ? (
              <Navigate to="/login" />
            ) : user.role === "ADMIN" ? (
              <Navigate to="/admin" />
            ) : user.role === "STORE_OWNER" ? (
              <Navigate to="/owner" />
            ) : (
              <Navigate to="/user" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
