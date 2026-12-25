import { useState, useEffect } from 'react';
import { apiUrl } from '../services/api';
import './SmartReviewSummary.css';

export default function SmartReviewSummary({ productId, onScrollToReviews }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(apiUrl(`/api/products/${productId}/ai-review-summary`));
      if (!response.ok) throw new Error('Failed to load AI summary');
      const data = await response.json();
      setSummary(data);
    } catch (err) {
      console.error('Error fetching SmartReview AI summary:', err);
      setError('Unable to load SmartReview AI analysis right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchSummary();
    }
  }, [productId]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const response = await fetch(apiUrl(`/api/products/${productId}/ai-review-summary/generate`), {
        method: 'POST'
      });
      const data = await response.json();
      if (data.summary) {
        setSummary(data.summary);
      }
    } catch (err) {
      console.error('Error refreshing summary:', err);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="smart-review-card smart-review-loading">
        <div className="smart-review-header">
          <div className="ai-badge-shimmer">🤖 SmartReview AI Analyzing...</div>
        </div>
        <p>Synthesizing verified customer experiences...</p>
      </div>
    );
  }

  if (error || !summary) {
    return null;
  }

  const {
    reviewCount = 0,
    averageRating = 0,
    overallSentiment = 'Mostly Positive',
    positivePoints = [],
    negativePoints = [],
    customerTakeaway = '',
    confidence = 'High',
    transparencyNote = ''
  } = summary;

  return (
    <div className="smart-review-card">
      <div className="smart-review-header">
        <div className="smart-review-title">
          <span className="ai-robot-icon">🤖</span>
          <span className="ai-brand-text">SmartReview AI</span>
          <span className="ai-verified-pill">Verified Analysis</span>
        </div>
        <button 
          onClick={handleRefresh} 
          disabled={refreshing}
          className="refresh-summary-btn"
          title="Re-analyze latest customer reviews"
        >
          {refreshing ? '🔄 Analyzing...' : '⚡ Refresh AI'}
        </button>
      </div>

      <div className="smart-review-meta">
        <span className="meta-count">
          Based on <strong>{reviewCount.toLocaleString()}</strong> verified customer {reviewCount === 1 ? 'review' : 'reviews'}
        </span>
        {averageRating > 0 && (
          <span className="meta-rating">
            ★ {averageRating} / 5
          </span>
        )}
      </div>

      {/* Confidence / Transparency Banner */}
      {confidence.includes('Low') && (
        <div className="smart-review-alert-warning">
          ℹ️ {transparencyNote || `Only ${reviewCount} verified review(s) available. Summary updates as more customers post reviews.`}
        </div>
      )}

      <div className="smart-review-body">
        <div className="sentiment-bar">
          <span className="sentiment-label">Overall Customer Opinion:</span>
          <span className={`sentiment-tag sentiment-${overallSentiment.toLowerCase().replace(/[^a-z]/g, '')}`}>
            {overallSentiment}
          </span>
        </div>

        <div className="themes-grid">
          {positivePoints.length > 0 && (
            <div className="theme-box positive-box">
              <h4>What Customers Like</h4>
              <ul>
                {positivePoints.map((pt, idx) => (
                  <li key={idx}>
                    <span className="theme-check">✓</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {negativePoints.length > 0 && (
            <div className="theme-box negative-box">
              <h4>Common Concerns</h4>
              <ul>
                {negativePoints.map((pt, idx) => (
                  <li key={idx}>
                    <span className="theme-warn">⚠</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {customerTakeaway && (
          <div className="takeaway-section">
            <h4>Customer Takeaway</h4>
            <p>"{customerTakeaway}"</p>
          </div>
        )}
      </div>

      <div className="smart-review-footer">
        <p className="disclaimer-text">
          🛡️ <em>This summary is generated from verified customer reviews and is intended to help you understand common customer experiences. It does not replace original customer reviews.</em>
        </p>
        {onScrollToReviews && (
          <button onClick={onScrollToReviews} className="read-original-btn">
            Read Original Reviews ({reviewCount}) →
          </button>
        )}
      </div>
    </div>
  );
}
