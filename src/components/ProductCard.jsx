import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './ProductCard.css';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function ProductCard({ product }) {
  const { isSignedIn } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const price = Number(product.price) || 0;
  const originalPrice = Number(product.originalPrice) || price;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.reviews) || 0;
  const stock = Number(product.stock) || 0;
  const discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const addProduct = () => {
    if (!isSignedIn) {
      navigate('/auth');
      return;
    }
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const handleImageError = (event) => {
    if (event.currentTarget.dataset.fallbackApplied) return;
    event.currentTarget.dataset.fallbackApplied = 'true';
    event.currentTarget.src = '/Images_SVH/1.jpg';
  };

  return (
    <article className="market-product-card">
      <div className="market-card-image">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><img src={encodeURI(product.image || '/Images_SVH/1.jpg')} alt={product.name} loading="lazy" onError={handleImageError} /></Link>
        {discount > 0 && <span className="market-discount">-{discount}%</span>}
        {product.isFeatured && <span className="market-featured">Popular</span>}
        <button className={`market-save ${isInWishlist(product.id) ? 'is-saved' : ''}`} type="button" onClick={() => toggleWishlist(product)} aria-label={`${isInWishlist(product.id) ? 'Remove' : 'Save'} ${product.name} ${isInWishlist(product.id) ? 'from' : 'to'} wishlist`}>{isInWishlist(product.id) ? '♥' : '♡'}</button>
      </div>
      <div className="market-card-body">
        <div className="market-card-brand">{product.brand || 'Sree Vinayaka Hardwares'}</div>
        <Link className="market-card-title" to={`/product/${product.id}`}>{product.name}</Link>
        <div className="market-card-rating" aria-label={`${rating} out of 5 stars`}><span>{rating ? rating.toFixed(1) : 'New'}</span><b>{'★'.repeat(Math.round(rating))}<i>{'★'.repeat(5 - Math.round(rating))}</i></b><small>{reviews.toLocaleString('en-IN')}</small></div>
        <div className="market-price-row"><strong>{rupees.format(price)}</strong>{discount > 0 && <del>{rupees.format(originalPrice)}</del>}</div>
        {discount > 0 && <div className="market-savings">Save {rupees.format(originalPrice - price)}</div>}
        <div className={`market-stock ${stock > 0 ? 'available' : 'unavailable'}`}>{stock > 0 ? 'In stock' : 'Currently unavailable'}</div>
        <button className={`market-add-button ${added ? 'is-added' : ''}`} onClick={addProduct} disabled={stock <= 0}>{stock <= 0 ? 'Out of stock' : added ? 'Added to cart' : 'Add to cart'}</button>
      </div>
    </article>
  );
}
