import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import api from "../../services/api";
import UserList from "./UserList";
import StoreList from "./StoreList";
import CreateUser from "./CreateUser";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get("/admin/dashboard/stats");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="admin-dashboard">
        <div className="admin-tabs">
          <button
            className={activeTab === "dashboard" ? "tab-active" : "tab"}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={activeTab === "users" ? "tab-active" : "tab"}
            onClick={() => setActiveTab("users")}
          >
            Manage Users
          </button>
          <button
            className={activeTab === "stores" ? "tab-active" : "tab"}
            onClick={() => setActiveTab("stores")}
          >
            Manage Stores
          </button>
          <button
            className={activeTab === "create-user" ? "tab-active" : "tab"}
            onClick={() => setActiveTab("create-user")}
          >
            Create User
          </button>
        </div>

        {activeTab === "dashboard" && (
          <div>
            <h2>Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Users</h3>
                <p>{stats.totalUsers}</p>
              </div>
              <div className="stat-card">
                <h3>Total Stores</h3>
                <p>{stats.totalStores}</p>
              </div>
              <div className="stat-card">
                <h3>Total Ratings</h3>
                <p>{stats.totalRatings}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && <UserList />}
        {activeTab === "stores" && <StoreList />}
        {activeTab === "create-user" && (
          <CreateUser onUserCreated={fetchStats} />
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;
