import React from "react";
import "./RatingsList.css";

const RatingsList = ({ ratings }) => {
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

  if (ratings.length === 0) {
    return (
      <div className="card">
        <p className="no-ratings">No ratings yet for this store.</p>
      </div>
    );
  }

  return (
    <div className="ratings-list">
      <h3>User Ratings</h3>
      <div className="ratings-table">
        <table className="table">
          <thead>
            <tr>
              <th>User Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Rating</th>
              <th>Submitted Date</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((rating, index) => (
              <tr key={index}>
                <td>{rating.userName}</td>
                <td>{rating.userEmail}</td>
                <td>{rating.userAddress}</td>
                <td>
                  <div className="rating-stars">
                    {renderStars(rating.rating)}
                  </div>
                  <span>({rating.rating})</span>
                </td>
                <td>{new Date(rating.submittedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RatingsList;
