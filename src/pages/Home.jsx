import { useState, useEffect } from 'react';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { apiUrl } from '../services/api';

import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch(apiUrl('/api/products')),
          fetch(apiUrl('/api/categories')),
        ]);
        if (!productResponse.ok) throw new Error('Could not load product catalog');
        const data = await productResponse.json();
        setProducts(Array.isArray(data) ? data : []);
        if (categoryResponse.ok) {
          const categoryData = await categoryResponse.json();
          setCategories(Array.isArray(categoryData) ? categoryData : []);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const [activeTab, setActiveTab] = useState('all');

  // One featured product per category (first match)
  const categorySpotlight = categories
    .filter(c => c.id !== 'all')
    .map(cat => ({
      ...cat,
      // Prioritize explicit thumbnail, fallback to first product image
      displayImage: cat.image || cat.thumbnail || products.find(p => p.category === cat.id)?.image,
    }))
    .filter(c => c.displayImage);

  // 24 products for the main homepage showcase (Minimum 20 products as requested)
  const displayProducts = products
    .filter(p => activeTab === 'all' || p.category === activeTab)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 24);

  return (
    <div className="home">

      {/* ── Hero Carousel ──────────────────────────────────────────── */}
      <HeroCarousel />

      {/* ── Category Showcase ──────────────────────────────────────── */}
      <section className="category-showcase">
        <div className="section-header">
          <div>
            <span className="section-subtitle">EXPLORE DEPARTMENTS</span>
            <h2>Shop by Category</h2>
          </div>
          <Link to="/products" className="view-all">{loading ? 'Browse product catalog →' : `View all ${products.length.toLocaleString('en-IN')} products →`}</Link>
        </div>
        <div className="category-grid">
          {loading ? (
            <div className="loading">Loading categories...</div>
          ) : (
            categorySpotlight.map(({ id, name, icon, displayImage }) => (
              <Link
                key={id}
                to={`/products?category=${id}`}
                className="category-card"
              >
                <div className="category-card-img">
                  <img src={encodeURI(displayImage)} alt={name} />
                  <span className="category-img-badge">{products.filter(p => p.category === id).length} Items</span>
                </div>
                <div className="category-card-body">
                  <div className="category-title-row">
                    <span className="category-icon">{icon}</span>
                    <h3>{name}</h3>
                  </div>
                  <span className="explore-link">Shop Collection →</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* ── SmartReview AI Agent Interactive Highlight Banner ───────────── */}
      <section className="ai-feature-section">
        <div className="ai-feature-header">
          <span className="ai-badge-pill">🛡️ INTRODUCING SMARTREVIEW AI</span>
          <h2>Genuine Reviews Verified for Buyers, by Buyers</h2>
          <p>We combine verified purchase receipts with unbiased AI sentiment analysis to give you 100% honest product insights.</p>
        </div>

        <div className="ai-cards-grid">
          <div className="ai-feature-card">
            <div className="ai-card-step">01</div>
            <div className="ai-card-icon">🛒</div>
            <h3>Verified Purchase Gatekeeper</h3>
            <p>Only customers who actually bought and received the product can submit reviews. Fake reviews are 100% blocked.</p>
          </div>

          <div className="ai-feature-card active-card">
            <div className="ai-card-step">02</div>
            <div className="ai-card-icon">🤖</div>
            <h3>Smart Sentiment Synthesizer</h3>
            <p>Our AI agent analyzes hundreds of verified text reviews to extract real pros, cons, and durability ratings in seconds.</p>
          </div>

          <div className="ai-feature-card">
            <div className="ai-card-step">03</div>
            <div className="ai-card-icon">⚖️</div>
            <h3>Transparent & Unbiased</h3>
            <p>No sponsored rankings or paid boosts. Original reviews remain 100% visible so you can verify the AI summary yourself.</p>
          </div>
        </div>
      </section>

      {/* ── 24+ Featured Products Mega Showcase ──────────────────────── */}
      <section className="featured-section">
        <div className="section-header vertical-align">
          <div>
            <span className="section-subtitle">CURATED SELECTION</span>
            <h2>Top Rated & Trending Items ({displayProducts.length} Items Displayed)</h2>
          </div>
          <div className="home-tabs">
            <button 
              className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              ⚡ All Items ({products.length})
            </button>
            <button 
              className={`tab-btn ${activeTab === 'electronics' ? 'active' : ''}`}
              onClick={() => setActiveTab('electronics')}
            >
              📱 Tech & Gadgets
            </button>
            <button 
              className={`tab-btn ${activeTab === 'fashion' ? 'active' : ''}`}
              onClick={() => setActiveTab('fashion')}
            >
              👗 Fashion
            </button>
            <button 
              className={`tab-btn ${activeTab === 'home-kitchen' ? 'active' : ''}`}
              onClick={() => setActiveTab('home-kitchen')}
            >
              🏠 Home & Kitchen
            </button>
            <button 
              className={`tab-btn ${activeTab === 'switches' ? 'active' : ''}`}
              onClick={() => setActiveTab('switches')}
            >
              🔌 Smart Switches
            </button>
          </div>
        </div>

        <div className="products-grid mega-grid">
          {loading ? (
            <div className="loading">Loading 20+ products...</div>
          ) : (
            displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* ── Flash Sale Promo Banner ──────────────────────────────────── */}
      <section className="promo-banner">
        <div className="promo-inner">
          <div className="promo-text">
            <span className="promo-tag">🔥 FLASH MEGA SALE</span>
            <h2>Free Express Delivery + Up to 40% OFF</h2>
            <p>Shop 220+ verified products with instant SmartReview AI insights and express door delivery.</p>
            <Link to="/products" className="promo-cta">Explore All 220+ Products →</Link>
          </div>
          <div className="promo-emoji">⚡📱👗🚚</div>
        </div>
      </section>

    </div>
  );
}
