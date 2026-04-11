import React, { useState, useEffect } from "react";
import Layout from "../Layout/Layout";
import api from "../../services/api";
import RatingsList from "./RatingsList";
import "./OwnerDashboard.css";

const OwnerDashboard = () => {
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratings, setRatings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await api.get("/stores");
      const userStores = response.data.filter(
        (store) =>
          store.ownerName === JSON.parse(localStorage.getItem("user")).name,
      );
      setStores(userStores);
      if (userStores.length > 0) {
        setSelectedStore(userStores[0]);
      }
    } catch (error) {
      console.error("Error fetching stores:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRatings = async (storeId) => {
    setLoading(true);
    try {
      const response = await api.get(`/ratings/stores/${storeId}/ratings`);
      setRatings(response.data);
    } catch (error) {
      console.error("Error fetching ratings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStore) {
      fetchRatings(selectedStore.id);
    }
  }, [selectedStore]);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <Layout>
      <div className="owner-dashboard">
        <h2>Store Owner Dashboard</h2>

        {stores.length === 0 ? (
          <div className="card">
            <p>
              You don't have any stores yet. Contact admin to add stores for
              you.
            </p>
          </div>
        ) : (
          <>
            <div className="store-selector">
              <label>Select Store:</label>
              <select
                value={selectedStore?.id}
                onChange={(e) => {
                  const store = stores.find(
                    (s) => s.id === parseInt(e.target.value),
                  );
                  setSelectedStore(store);
                }}
              >
                {stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </div>

            {ratings && (
              <div className="ratings-summary">
                <div className="summary-card">
                  <h3>Store: {ratings.storeName}</h3>
                  <div className="summary-stats">
                    <div className="stat">
                      <label>Total Ratings:</label>
                      <span>{ratings.totalRatings}</span>
                    </div>
                    <div className="stat">
                      <label>Average Rating:</label>
                      <span className="rating-value">
                        {ratings.averageRating} / 5
                      </span>
                    </div>
                  </div>
                </div>

                <RatingsList ratings={ratings.ratings} />
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default OwnerDashboard;
