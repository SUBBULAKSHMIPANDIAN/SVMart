import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { apiUrl } from '../services/api';
import './Products.css';

const categoryNames = {
  bathroom: 'Bathroom & Sanitary', beauty: 'Beauty & Care', books: 'Books & Office',
  electrical: 'Electrical Essentials', electronics: 'Electronics & Tech', fans: 'Fans & Regulators',
  fashion: 'Fashion & Apparel', 'home-kitchen': 'Home & Kitchen', lighting: 'Lighting',
  outdoor: 'Outdoor & Garden', pipes: 'Pipes & Fittings', power: 'Power & Backup',
  pumps: 'Pumps & Motors', safety: 'Safety Equipment', sports: 'Sports & Fitness',
  switches: 'Switches & Sockets', tanks: 'Water Tanks', wiring: 'Wires & Cables',
};

const priceBands = [
  { id: 'all', label: 'Any price' },
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-2000', label: '₹500 – ₹2,000' },
  { id: '2000-10000', label: '₹2,000 – ₹10,000' },
  { id: 'over-10000', label: 'Over ₹10,000' },
];

function priceMatch(price, band) {
  if (band === 'under-500') return price < 500;
  if (band === '500-2000') return price >= 500 && price < 2000;
  if (band === '2000-10000') return price >= 2000 && price < 10000;
  if (band === 'over-10000') return price >= 10000;
  return true;
}

function formatCategory(id) {
  return categoryNames[id] || String(id || '').replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const [catalog, setCatalog] = useState([]);
  const [catalogSource, setCatalogSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priceBand, setPriceBand] = useState('all');
  const [minimumRating, setMinimumRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState(search);
  const pageSize = 24;

  useEffect(() => setSearchDraft(search), [search]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(apiUrl('/api/products'), { signal: controller.signal });
        if (!response.ok) throw new Error('Catalog service returned an error.');
        const data = await response.json();
        setCatalog(Array.isArray(data) ? data : []);
        setCatalogSource(response.headers.get('X-Catalog-Source') || 'catalog');
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError('We could not load the catalog. Check that the API server is running.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadCatalog();
    return () => controller.abort();
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    catalog.forEach((item) => counts.set(item.category, (counts.get(item.category) || 0) + 1));
    return [...counts.entries()].sort((a, b) => formatCategory(a[0]).localeCompare(formatCategory(b[0])));
  }, [catalog]);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const results = catalog.filter((product) => {
      const searchable = `${product.name || ''} ${product.brand || ''} ${product.description || ''} ${product.category || ''}`.toLowerCase();
      return (category === 'all' || product.category === category)
        && (!term || searchable.includes(term))
        && priceMatch(Number(product.price) || 0, priceBand)
        && (minimumRating === 0 || Number(product.rating) >= minimumRating)
        && (!inStockOnly || Number(product.stock) > 0);
    });
    return results.sort((a, b) => {
      if (sortBy === 'price-low') return Number(a.price) - Number(b.price);
      if (sortBy === 'price-high') return Number(b.price) - Number(a.price);
      if (sortBy === 'rating') return Number(b.rating) - Number(a.rating);
      if (sortBy === 'newest') return Number(b.id) - Number(a.id);
      return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || Number(b.rating) - Number(a.rating);
    });
  }, [catalog, category, search, priceBand, minimumRating, inStockOnly, sortBy]);

  const updateSearch = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchDraft.trim()) next.set('search', searchDraft.trim());
    else next.delete('search');
    setPage(1);
    setSearchParams(next);
  };

  const selectCategory = (nextCategory) => {
    const next = new URLSearchParams(searchParams);
    if (nextCategory === 'all') next.delete('category');
    else next.set('category', nextCategory);
    setPage(1);
    setSearchParams(next);
  };

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pageProducts = visibleProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const title = search
    ? `Results for “${search}”`
    : category === 'all' ? 'Shop all products' : formatCategory(category);
  const isMongo = catalogSource === 'mongodb';

  return (
    <div className="marketplace-page">
      <div className="marketplace-breadcrumb"><Link to="/">Home</Link><span>/</span><span>{category === 'all' ? 'All departments' : formatCategory(category)}</span></div>
      <section className="marketplace-heading">
        <div>
          <div className="marketplace-kicker">SREE VINAYAKA HARDWARES <i /> ONLINE CATALOG</div>
          <h1>{title}</h1>
          <p>Find the right electrical, lighting, plumbing, and home essential from our product catalog.</p>
        </div>
      <div className={`catalog-source ${isMongo ? 'source-live' : 'source-fallback'}`}><span />{isMongo ? 'MongoDB inventory' : 'JSON catalog fallback'}</div>
      </section>

      <div className="marketplace-layout">
        <aside className="marketplace-filters" aria-label="Product filters">
          <div className="filter-heading"><h2>Departments</h2><button onClick={() => selectCategory('all')}>Reset</button></div>
          <button className={`department-option ${category === 'all' ? 'selected' : ''}`} onClick={() => selectCategory('all')}><span>All products</span><b>{catalog.length}</b></button>
          <div className="department-list">{categoryCounts.map(([id, count]) => <button key={id} className={`department-option ${category === id ? 'selected' : ''}`} onClick={() => selectCategory(id)}><span>{formatCategory(id)}</span><b>{count}</b></button>)}</div>

          <div className="filter-group"><h2>Customer rating</h2>{[4, 3, 2].map((rating) => <button key={rating} className={`rating-filter ${minimumRating === rating ? 'selected' : ''}`} onClick={() => { setMinimumRating(minimumRating === rating ? 0 : rating); setPage(1); }}><span className="rating-filter-stars">{'★'.repeat(rating)}<i>{'★'.repeat(5 - rating)}</i></span><span>& up</span></button>)}</div>

          <div className="filter-group"><h2>Price</h2>{priceBands.map((band) => <button key={band.id} className={`radio-filter ${priceBand === band.id ? 'selected' : ''}`} onClick={() => { setPriceBand(band.id); setPage(1); }}><i />{band.label}</button>)}</div>

          <div className="filter-group"><h2>Availability</h2><label className="stock-filter"><input type="checkbox" checked={inStockOnly} onChange={(event) => { setInStockOnly(event.target.checked); setPage(1); }} />In stock only</label></div>
        </aside>

        <main className="marketplace-results">
          <form className="catalog-search" onSubmit={updateSearch}><div><span className="search-glyph">⌕</span><input value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search products, brands and categories" aria-label="Search catalog" />{searchDraft && <button type="button" onClick={() => setSearchDraft('')} aria-label="Clear search">×</button>}</div><button className="catalog-search-submit" type="submit">Search</button></form>
          <div className="results-toolbar"><div className="results-count"><strong>{loading ? 'Loading…' : visibleProducts.length.toLocaleString('en-IN')}</strong> results{search && <> for <b>“{search}”</b></>}{!loading && <span className="catalog-total">from {catalog.length.toLocaleString('en-IN')} catalog items</span>}</div><label className="sort-control"><span>Sort by:</span><select value={sortBy} onChange={(event) => { setSortBy(event.target.value); setPage(1); }}><option value="featured">Featured</option><option value="rating">Avg. customer review</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="newest">Newest arrivals</option></select></label></div>

          {loading ? <div className="catalog-loading-grid">{Array.from({ length: 8 }, (_, index) => <div className="catalog-skeleton" key={index}><div /><span /><i /><b /></div>)}</div>
            : error ? <div className="catalog-empty"><strong>Catalog unavailable</strong><p>{error}</p><button onClick={() => window.location.reload()}>Try again</button></div>
              : visibleProducts.length ? <><div className="marketplace-product-grid">{pageProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div><div className="catalog-pagination"><span>Page {currentPage} of {pageCount}</span><div><button disabled={currentPage === 1} onClick={() => { setPage(Math.max(1, currentPage - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} className={currentPage === number ? 'current-page' : ''} onClick={() => { setPage(number); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{number}</button>)}<button disabled={currentPage === pageCount} onClick={() => { setPage(Math.min(pageCount, currentPage + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Next</button></div></div></>
                : <div className="catalog-empty"><strong>No products match those filters.</strong><p>Try another department, price range, or search term.</p><button onClick={() => { setPriceBand('all'); setMinimumRating(0); setInStockOnly(false); setSearchDraft(''); setPage(1); setSearchParams({}); }}>Clear filters</button></div>}
          {!loading && visibleProducts.length > 0 && <div className="catalog-end-note"><span />Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, visibleProducts.length)} of {visibleProducts.length.toLocaleString('en-IN')} items <span /></div>}
        </main>
      </div>
    </div>
  );
}
