import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import './HeroCarousel.css';

const slides = [
    {
        id: 1,
        tag: 'NEW FLAGSHIP RELEASE',
        title: 'Apple iPhone 15 Pro & Premium Tech',
        subtitle: 'Grade 5 Titanium design, A17 Pro chip & SmartReview AI Analysis',
        cta: 'Shop Electronics',
        link: '/products?category=electronics',
        accent: '#3b82f6',
        bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #3b82f6 100%)',
        icon: '📱',
        badge: 'Top Rated Tech',
    },
    {
        id: 2,
        tag: 'TRENDING FASHION',
        title: 'Styles for Every Season',
        subtitle: 'Explore premium denim, Nike performance footwear & designer wear',
        cta: 'Shop Fashion',
        link: '/products?category=fashion',
        accent: '#ec4899',
        bg: 'linear-gradient(135deg, #1f002b 0%, #3b004f 60%, #ec4899 100%)',
        icon: '👕',
        badge: 'Up to 50% OFF',
    },
    {
        id: 3,
        tag: 'SMART KITCHEN',
        title: 'Ninja Air Fryers & Espresso Makers',
        subtitle: 'Transform your cooking with digital Touchscreen air fryers & barista espresso machines',
        cta: 'Shop Home & Kitchen',
        link: '/products?category=home-kitchen',
        accent: '#10b981',
        bg: 'linear-gradient(135deg, #001a0f 0%, #003320 60%, #10b981 100%)',
        icon: '🏠',
        badge: 'Bestselling Home',
    },
    {
        id: 4,
        tag: 'GLOW & GROOM',
        title: 'Skincare & Grooming Essentials',
        subtitle: 'The Ordinary Serums, Philips All-In-One Trimmers & organic cleansers',
        cta: 'Shop Beauty',
        link: '/products?category=beauty',
        accent: '#f43f5e',
        bg: 'linear-gradient(135deg, #2b0010 0%, #4a001b 60%, #f43f5e 100%)',
        icon: '💄',
        badge: '100% Genuine',
    },
    {
        id: 5,
        tag: 'FITNESS GOALS',
        title: 'Gym Gear, Dumbbells & Bicycles',
        subtitle: 'Decathlon anti-slip TPE yoga mats, Flexbell quick-adjust dumbbells & mountain bikes',
        cta: 'Shop Sports',
        link: '/products?category=sports',
        accent: '#f59e0b',
        bg: 'linear-gradient(135deg, #1a1000 0%, #2d1f00 60%, #f59e0b 100%)',
        icon: '🏋️',
        badge: 'Free Shipping',
    },
    {
        id: 6,
        tag: 'HARDWARE & ELECTRICAL',
        title: 'LED Lighting & Modular Switches',
        subtitle: 'Energy saver BLDC fans, modular switches, water pumps & home safety gear',
        cta: 'Shop Hardware',
        link: '/products?category=switches',
        accent: '#06b6d4',
        bg: 'linear-gradient(135deg, #0c1a3a 0%, #0e3a5a 60%, #06b6d4 100%)',
        icon: '⚡',
        badge: 'ISI Certified',
    },
];

export default function HeroCarousel() {
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);

    const next = useCallback(() => setCurrent(c => (c + 1) % slides.length), []);
    const prev = () => setCurrent(c => (c - 1 + slides.length) % slides.length);

    useEffect(() => {
        if (paused) return;
        const timer = setInterval(next, 4500);
        return () => clearInterval(timer);
    }, [paused, next]);

    const slide = slides[current];

    return (
        <div
            className="hero-carousel"
            style={{ background: slide.bg }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {/* Slides */}
            {slides.map((s, i) => (
                <div
                    key={s.id}
                    className={`carousel-slide ${i === current ? 'active' : i === (current - 1 + slides.length) % slides.length ? 'prev' : ''}`}
                >
                    <div className="slide-content">
                        {/* Left: Text */}
                        <div className="slide-text">
                            <span className="slide-tag" style={{ color: s.accent }}>{s.tag}</span>
                            <h1 className="slide-title">{s.title}</h1>
                            <p className="slide-subtitle">{s.subtitle}</p>
                            <div className="slide-actions">
                                <Link to={s.link} className="slide-cta" style={{ background: s.accent }}>
                                    {s.cta} →
                                </Link>
                                <span className="slide-badge">{s.badge}</span>
                            </div>
                        </div>

                        {/* Right: Visual */}
                        <div className="slide-visual">
                            <div className="slide-icon-wrap" style={{ boxShadow: `0 0 80px ${s.accent}55` }}>
                                <span className="slide-icon">{s.icon}</span>
                            </div>
                            {/* Floating orbs */}
                            <div className="orb orb1" style={{ background: s.accent }} />
                            <div className="orb orb2" style={{ background: s.accent }} />
                            <div className="orb orb3" style={{ background: s.accent }} />
                        </div>
                    </div>
                </div>
            ))}

            {/* Arrows */}
            <button className="carousel-arrow left" onClick={prev} aria-label="Previous slide">‹</button>
            <button className="carousel-arrow right" onClick={next} aria-label="Next slide">›</button>

            {/* Dot indicators */}
            <div className="carousel-dots">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        className={`dot ${i === current ? 'active' : ''}`}
                        style={i === current ? { background: slide.accent } : {}}
                        onClick={() => setCurrent(i)}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>

            {/* Progress bar */}
            <div className="carousel-progress">
                <div
                    key={current}
                    className="progress-bar"
                    style={{ '--accent': slide.accent }}
                />
            </div>

            {/* Bottom Hero Trust Stats Strip */}
            <div className="hero-stats-strip">
                <div className="hero-stat-item">
                    <span className="stat-number">220+</span>
                    <span className="stat-label">Verified Products</span>
                </div>
                <div className="hero-stat-divider">|</div>
                <div className="hero-stat-item">
                    <span className="stat-number">100%</span>
                    <span className="stat-label">Genuine Buyer Reviews</span>
                </div>
                <div className="hero-stat-divider">|</div>
                <div className="hero-stat-item">
                    <span className="stat-number">4.9 ★</span>
                    <span className="stat-label">SmartReview AI Score</span>
                </div>
                <div className="hero-stat-divider">|</div>
                <div className="hero-stat-item">
                    <span className="stat-number">24h</span>
                    <span className="stat-label">Express Delivery</span>
                </div>
            </div>
        </div>
    );
}
