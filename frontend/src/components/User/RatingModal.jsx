import React, { useState } from "react";
import "./RatingModal.css";

const RatingModal = ({ currentRating, onClose, onSubmit, loading }) => {
  const [rating, setRating] = useState(currentRating || 0);
  const [hover, setHover] = useState(0);

  const handleSubmit = () => {
    if (rating === 0) {
      alert("Please select a rating");
      return;
    }
    onSubmit(rating);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="rating-modal" onClick={(e) => e.stopPropagation()}>
        <h3>{currentRating ? "Update Your Rating" : "Rate This Store"}</h3>

        <div className="rating-selector">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="star-btn"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
            >
              <span
                className={
                  star <= (hover || rating) ? "star-filled" : "star-empty"
                }
              >
                ★
              </span>
            </button>
          ))}
        </div>

        <div className="rating-text">
          {rating === 1 && "Poor"}
          {rating === 2 && "Fair"}
          {rating === 3 && "Good"}
          {rating === 4 && "Very Good"}
          {rating === 5 && "Excellent"}
        </div>

        <div className="modal-actions">
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Submitting..." : currentRating ? "Update" : "Submit"}
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;
