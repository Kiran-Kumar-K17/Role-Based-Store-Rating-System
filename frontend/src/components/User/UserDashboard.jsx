import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import api from "../../services/api";
import StoreCard from "./StoreCard";
import "./UserDashboard.css";

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    fetchStores();
  }, [search, sortBy, sortOrder]);

  const fetchStores = async () => {
    try {
      const response = await api.get(
        `/stores?search=${search}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      );
      setStores(response.data);
    } catch (error) {
      console.error("Error fetching stores:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRatingUpdate = () => {
    fetchStores();
  };

  if (loading) return <div className="loading">Loading stores...</div>;

  return (
    <Layout>
      <div className="user-dashboard">
        <h2>All Stores</h2>

        <div className="filters">
          <input
            type="text"
            placeholder="Search by store name or address..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">Name</option>
              <option value="rating">Rating</option>
              <option value="createdAt">Date Added</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>

        <div className="stores-grid">
          {stores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              onRatingUpdate={handleRatingUpdate}
            />
          ))}
        </div>

        {stores.length === 0 && (
          <div className="no-results">No stores found</div>
        )}
      </div>
    </Layout>
  );
};

export default UserDashboard;
