import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import '../index.css';
import ShopApp from './ShopApp.jsx';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY for the archived electrical shop app.');
}

createRoot(document.getElementById('root')).render(
  <StrictMode><ClerkProvider publishableKey={publishableKey}><ShopApp /></ClerkProvider></StrictMode>,
);
