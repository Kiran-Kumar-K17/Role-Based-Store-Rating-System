import React, { useState, useEffect } from "react";
import api from "../../services/api";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    fetchUsers();
  }, [search, sortBy, sortOrder]);

  const fetchUsers = async () => {
    try {
      const response = await api.get(
        `/admin/users?search=${search}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      );
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const getRoleBadge = (role) => {
    const colors = {
      ADMIN: "badge-danger",
      STORE_OWNER: "badge-warning",
      USER: "badge-success",
    };
    return `badge ${colors[role] || "badge-secondary"}`;
  };

  if (loading) return <div className="loading">Loading users...</div>;

  return (
    <div>
      <h2>User Management</h2>
      <input
        type="text"
        placeholder="Search users..."
        className="search-bar"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <table className="table">
        <thead>
          <tr>
            <th onClick={() => handleSort("name")}>
              Name {sortBy === "name" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th onClick={() => handleSort("email")}>
              Email {sortBy === "email" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th>Address</th>
            <th onClick={() => handleSort("role")}>
              Role {sortBy === "role" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th onClick={() => handleSort("createdAt")}>
              Created{" "}
              {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.address}</td>
              <td>
                <span className={getRoleBadge(user.role)}>{user.role}</span>
              </td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserList;
