import { lazy, Suspense } from 'react';
import App from './App.jsx';

const ShopShell = lazy(() => import('./legacy/ShopShell.jsx'));

export default function RootApp() {
  const isShopRoute = window.location.pathname === '/shop' || window.location.pathname.startsWith('/shop/');
  if (!isShopRoute) return <App />;
  return <Suspense fallback={<div className="shop-loading">Opening the customer shop…</div>}><ShopShell /></Suspense>;
}
