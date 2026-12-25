import { useState, useEffect } from 'react';
import { apiUrl } from '../services/api';
import { useUser } from '@clerk/clerk-react';
import './ProductReviewsSection.css';

export default function ProductReviewsSection({ productId }) {
  const { user } = useUser();
  const [reviewsData, setReviewsData] = useState({ reviews: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [selectedRating, setSelectedRating] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [withImages, setWithImages] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  // Review Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eligibility, setEligibility] = useState({ eligible: false, reason: '' });
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newImageInput, setNewImageInput] = useState('');
  const [reviewImages, setReviewImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  // Image Preview Modal
  const [previewImage, setPreviewImage] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        rating: selectedRating,
        verifiedOnly: verifiedOnly ? 'true' : 'false',
        withImages: withImages ? 'true' : 'false',
        sort: sortBy
      });

      const response = await fetch(apiUrl(`/api/products/${productId}/reviews?${queryParams}`));
      const data = await response.json();
      setReviewsData(data);
    } catch {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId, selectedRating, verifiedOnly, withImages, sortBy]);

  // Check review eligibility when user clicks "Write a Review"
  const handleOpenReviewModal = async () => {
    setSubmitError('');
    setSubmitSuccess('');
    setIsModalOpen(true);

    if (!user) {
      setEligibility({ eligible: false, reason: 'Please sign in to your SmartCart AI account to check purchase review eligibility.' });
      return;
    }

    try {
      setCheckingEligibility(true);
      const response = await fetch(apiUrl(`/api/products/${productId}/review-eligibility?userId=${user.id}`));
      const data = await response.json();
      setEligibility(data);
    } catch {
      setEligibility({ eligible: false, reason: 'Failed to verify purchase history.' });
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleAddImage = () => {
    if (newImageInput.trim() && reviewImages.length < 3) {
      setReviewImages([...reviewImages, newImageInput.trim()]);
      setNewImageInput('');
    }
  };

  const handleRemoveImage = (idx) => {
    setReviewImages(reviewImages.filter((_, i) => i !== idx));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      setSubmitError('Please write your review feedback.');
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError('');

      const payload = {
        userId: user.id,
        userName: user.fullName || user.firstName || 'Verified Customer',
        userEmail: user.primaryEmailAddress?.emailAddress || '',
        userAvatar: user.imageUrl || '',
        rating: newRating,
        title: newTitle,
        comment: newComment,
        images: reviewImages
      };

      const response = await fetch(apiUrl(`/api/products/${productId}/reviews`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setSubmitSuccess('Thank you! Your verified purchase review has been posted.');
      setTimeout(() => {
        setIsModalOpen(false);
        setNewComment('');
        setNewTitle('');
        setReviewImages([]);
        fetchReviews();
      }, 1500);

    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpfulVote = async (reviewId) => {
    if (!user) {
      alert('Please sign in to vote on helpful reviews.');
      return;
    }

    try {
      const response = await fetch(apiUrl(`/api/reviews/${reviewId}/helpful`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      const data = await response.json();

      setReviewsData(prev => ({
        ...prev,
        reviews: prev.reviews.map(r => {
          if (r.id === reviewId) {
            const hasVoted = r.helpfulVotes?.includes(user.id);
            const updatedVotes = hasVoted
              ? r.helpfulVotes.filter(id => id !== user.id)
              : [...(r.helpfulVotes || []), user.id];
            return {
              ...r,
              helpfulCount: data.helpfulCount,
              helpfulVotes: updatedVotes
            };
          }
          return r;
        })
      }));
    } catch (err) {
      console.error('Error voting helpful:', err);
    }
  };

  const { reviews = [], stats } = reviewsData;
  const totalCount = stats?.totalCount || reviews.length;
  const avgRating = stats?.averageRating || (reviews.reduce((acc, r) => acc + r.rating, 0) / (totalCount || 1)).toFixed(1);
  const dist = stats?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  return (
    <div className="product-reviews-section" id="verified-customer-reviews">
      <div className="reviews-section-header">
        <div>
          <h2>Verified Customer Reviews</h2>
          <p className="subtitle-text">Authentic feedback exclusively from buyers who purchased and received this product</p>
        </div>
        <button onClick={handleOpenReviewModal} className="write-review-btn">
          ✍️ Write a Review
        </button>
      </div>

      {/* Ratings Summary Card */}
      <div className="ratings-overview-card">
        <div className="overall-score-box">
          <span className="big-rating-number">{totalCount > 0 ? avgRating : 'N/A'}</span>
          <div className="rating-stars-row">
            {'★'.repeat(Math.round(avgRating || 5))}
            <span className="star-empty">{'★'.repeat(5 - Math.round(avgRating || 5))}</span>
          </div>
          <span className="rating-count-text">Based on {totalCount.toLocaleString()} verified reviews</span>
        </div>

        <div className="rating-bars-box">
          {[5, 4, 3, 2, 1].map(star => {
            const count = dist[star] || 0;
            const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            return (
              <div key={star} className="rating-bar-row">
                <span className="star-label">{star} ★</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%` }}></div>
                </div>
                <span className="pct-label">{pct}% ({count})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="reviews-toolbar">
        <div className="toolbar-filters">
          <button
            className={`filter-chip ${selectedRating === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedRating('all')}
          >
            All Ratings
          </button>
          {[5, 4, 3, 2, 1].map(star => (
            <button
              key={star}
              className={`filter-chip ${selectedRating === String(star) ? 'active' : ''}`}
              onClick={() => setSelectedRating(String(star))}
            >
              {star} ★
            </button>
          ))}
          <label className="checkbox-filter">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={e => setVerifiedOnly(e.target.checked)}
            />
            Verified Only
          </label>
          <label className="checkbox-filter">
            <input
              type="checkbox"
              checked={withImages}
              onChange={e => setWithImages(e.target.checked)}
            />
            With Images
          </label>
        </div>

        <div className="toolbar-sort">
          <label>Sort by:</label>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="loading-reviews">Loading customer reviews...</div>
      ) : reviews.length > 0 ? (
        <div className="reviews-list">
          {reviews.map(review => {
            const hasVoted = user && review.helpfulVotes?.includes(user.id);
            return (
              <div key={review.id} className="review-card">
                <div className="review-card-header">
                  <div className="user-info-row">
                    <div className="user-avatar">
                      {review.userName ? review.userName[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <h4 className="user-name">{review.userName}</h4>
                      {review.verifiedPurchase && (
                        <span className="verified-badge">
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="review-date">
                    {new Date(review.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    })}
                  </span>
                </div>

                <div className="review-rating-row">
                  <span className="stars-gold">{'★'.repeat(review.rating)}</span>
                  <span className="stars-gray">{'★'.repeat(5 - review.rating)}</span>
                  {review.title && <h5 className="review-title">{review.title}</h5>}
                </div>

                <p className="review-comment">{review.comment}</p>

                {/* Review Images */}
                {review.images && review.images.length > 0 && (
                  <div className="review-images-row">
                    {review.images.map((imgUrl, i) => (
                      <img
                        key={i}
                        src={imgUrl}
                        alt="Customer product photo"
                        className="review-thumb-img"
                        onClick={() => setPreviewImage(imgUrl)}
                      />
                    ))}
                  </div>
                )}

                <div className="review-card-footer">
                  <button
                    onClick={() => handleHelpfulVote(review.id)}
                    className={`helpful-btn ${hasVoted ? 'voted' : ''}`}
                  >
                    👍 Helpful ({review.helpfulCount || 0})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-reviews-box">
          <p>No verified reviews match your filter criteria.</p>
        </div>
      )}

      {/* Write Review Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="review-modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Write a Verified Customer Review</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>

            {checkingEligibility ? (
              <div className="modal-checking">
                <div className="spinner"></div>
                <p>Verifying purchase eligibility on SmartCart backend...</p>
              </div>
            ) : !eligibility.eligible ? (
              <div className="modal-ineligible-box">
                <div className="ineligible-icon">🔒</div>
                <h4>Verified Purchase Required</h4>
                <p className="ineligible-reason">{eligibility.reason}</p>
                <p className="ineligible-policy-note">
                  <em>SmartCart AI strict policy: Only customers who purchased and received this item can post a review. This ensures 100% genuine reviews for future buyers.</em>
                </p>
                <button onClick={() => setIsModalOpen(false)} className="modal-cancel-btn">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="review-form">
                {submitSuccess ? (
                  <div className="submit-success-alert">{submitSuccess}</div>
                ) : (
                  <>
                    <div className="verified-status-banner">
                      ✓ Verified Purchase Confirmed for Order #{eligibility.orderId?.toString().slice(-6)}
                    </div>

                    {submitError && <div className="submit-error-alert">{submitError}</div>}

                    <div className="form-group">
                      <label>Overall Rating *</label>
                      <div className="star-rating-selector">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            className={`star-select ${star <= newRating ? 'active' : ''}`}
                            onClick={() => setNewRating(star)}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Headline / Summary Title (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Excellent build quality and easy installation"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>Your Detailed Feedback *</label>
                      <textarea
                        rows={4}
                        placeholder="Describe your actual experience with this product, its quality, performance, and durability..."
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Product Photos (Optional - Max 3)</label>
                      <div className="image-input-row">
                        <input
                          type="url"
                          placeholder="Paste image URL (e.g. https://... or /Images_SVH/sample.jpg)"
                          value={newImageInput}
                          onChange={e => setNewImageInput(e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={handleAddImage}
                          disabled={reviewImages.length >= 3}
                          className="add-img-btn"
                        >
                          + Add Photo
                        </button>
                      </div>

                      {reviewImages.length > 0 && (
                        <div className="review-images-preview-row">
                          {reviewImages.map((img, i) => (
                            <div key={i} className="img-preview-chip">
                              <img src={img} alt="Preview" />
                              <button type="button" onClick={() => handleRemoveImage(i)}>✕</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="modal-actions">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="modal-cancel-btn">
                        Cancel
                      </button>
                      <button type="submit" disabled={submitting} className="modal-submit-btn">
                        {submitting ? 'Submitting...' : 'Post Verified Review'}
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {previewImage && (
        <div className="lightbox-overlay" onClick={() => setPreviewImage(null)}>
          <div className="lightbox-content" onClick={e => e.stopPropagation()}>
            <img src={previewImage} alt="Customer product enlargement" />
            <button className="close-lightbox" onClick={() => setPreviewImage(null)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
