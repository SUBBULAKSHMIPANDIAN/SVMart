import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      {/* Sleek Trust & Features Strip */}
      <div className="footer-trust-strip">
        <div className="trust-item">
          <span className="trust-icon">🛡️</span>
          <div>
            <h4>Verified Customer Reviews</h4>
            <p>100% genuine buyer feedback only</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">🤖</span>
          <div>
            <h4>SmartReview AI Agent</h4>
            <p>Unbiased automated review synthesis</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">🚀</span>
          <div>
            <h4>Express Fast Shipping</h4>
            <p>Free delivery on orders ₹999+</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">🔒</span>
          <div>
            <h4>Secure Payments</h4>
            <p>256-bit encrypted checkout</p>
          </div>
        </div>
      </div>

      <div className="footer-container">
        <div className="footer-section brand-col">
          <div className="footer-logo">
            <span className="logo-badge">SC</span>
            <span className="logo-text">SmartCart AI</span>
          </div>
          <p>The next-generation mega store featuring verified buyer reviews and unbiased SmartReview AI analysis across Tech, Fashion, Home, Beauty, Sports & Hardware.</p>
        </div>
        
        <div className="footer-section">
          <h3>Popular Departments</h3>
          <ul>
            <li><a href="/products?category=electronics">Electronics & Tech</a></li>
            <li><a href="/products?category=fashion">Fashion & Apparel</a></li>
            <li><a href="/products?category=home-kitchen">Home & Kitchen</a></li>
            <li><a href="/products?category=beauty">Beauty & Grooming</a></li>
            <li><a href="/products?category=sports">Sports & Fitness</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Customer Care</h3>
          <ul>
            <li><a href="#orders">Track Order</a></li>
            <li><a href="#shipping">Shipping & Delivery</a></li>
            <li><a href="#returns">Returns & Refunds</a></li>
            <li><a href="#smartreview">SmartReview AI FAQ</a></li>
            <li><a href="#support">24/7 Support Center</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Connect & Follow</h3>
          <p className="sub-text">Join 100,000+ smart shoppers for exclusive weekly deals.</p>
          <div className="social-links">
            <a href="#facebook" title="Facebook">f</a>
            <a href="#twitter" title="Twitter">𝕏</a>
            <a href="#instagram" title="Instagram">📷</a>
            <a href="#linkedin" title="LinkedIn">in</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} SmartCart AI Platform. All rights reserved. | Powered by SmartReview AI Agent</p>
      </div>
    </footer>
  );
}
