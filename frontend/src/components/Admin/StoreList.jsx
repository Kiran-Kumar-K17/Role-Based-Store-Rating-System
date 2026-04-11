import React, { useState, useEffect } from "react";
import api from "../../services/api";

const StoreList = () => {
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
        `/admin/stores?search=${search}&sortBy=${sortBy}&sortOrder=${sortOrder}`,
      );
      setStores(response.data);
    } catch (error) {
      console.error("Error fetching stores:", error);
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

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? "star-filled" : "star-empty"}>
          ★
        </span>,
      );
    }
    return stars;
  };

  if (loading) return <div className="loading">Loading stores...</div>;

  return (
    <div>
      <h2>Store Management</h2>
      <input
        type="text"
        placeholder="Search stores..."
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
            <th>Email</th>
            <th>Address</th>
            <th>Owner</th>
            <th onClick={() => handleSort("rating")}>
              Rating {sortBy === "rating" && (sortOrder === "asc" ? "↑" : "↓")}
            </th>
            <th>Total Ratings</th>
          </tr>
        </thead>
        <tbody>
          {stores.map((store) => (
            <tr key={store.id}>
              <td>{store.name}</td>
              <td>{store.email}</td>
              <td>{store.address}</td>
              <td>{store.ownerName}</td>
              <td>
                <div className="rating-stars">
                  {renderStars(Math.round(store.averageRating))}
                </div>
                <span>({store.averageRating})</span>
              </td>
              <td>{store.totalRatings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StoreList;
