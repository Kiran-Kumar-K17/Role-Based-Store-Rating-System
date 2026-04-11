import React, { useState } from "react";
import api from "../../services/api";
import RatingModal from "./RatingModal";
import "./StoreCard.css";

const StoreCard = ({ store, onRatingUpdate }) => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span
          key={i}
          className={i <= Math.round(rating) ? "star-filled" : "star-empty"}
        >
          ★
        </span>,
      );
    }
    return stars;
  };

  const handleRatingSubmit = async (rating) => {
    setLoading(true);
    try {
      await api.post(`/ratings/stores/${store.id}`, { rating });
      onRatingUpdate();
      setShowModal(false);
    } catch (error) {
      console.error("Error submitting rating:", error);
      alert("Failed to submit rating. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRatingUpdate = async (rating) => {
    setLoading(true);
    try {
      await api.put(`/ratings/stores/${store.id}`, { rating });
      onRatingUpdate();
      setShowModal(false);
    } catch (error) {
      console.error("Error updating rating:", error);
      alert("Failed to update rating. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="store-card">
        <h3>{store.name}</h3>
        <p className="store-address">{store.address}</p>
        <p className="store-owner">Owner: {store.ownerName}</p>

        <div className="rating-section">
          <div className="average-rating">
            <strong>Average Rating:</strong>
            <div className="stars">{renderStars(store.averageRating)}</div>
            <span>({store.averageRating} / 5)</span>
          </div>

          {store.userRating && (
            <div className="user-rating">
              <strong>Your Rating:</strong>
              <div className="stars">{renderStars(store.userRating)}</div>
              <span>({store.userRating})</span>
            </div>
          )}

          <button
            className="btn btn-primary rate-btn"
            onClick={() => setShowModal(true)}
          >
            {store.userRating ? "Update Rating" : "Rate This Store"}
          </button>
        </div>
      </div>

      {showModal && (
        <RatingModal
          currentRating={store.userRating}
          onClose={() => setShowModal(false)}
          onSubmit={store.userRating ? handleRatingUpdate : handleRatingSubmit}
          loading={loading}
        />
      )}
    </>
  );
};

export default StoreCard;
