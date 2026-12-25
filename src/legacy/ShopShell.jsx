import { ClerkProvider } from '@clerk/clerk-react';
import ShopApp from './ShopApp.jsx';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

export default function ShopShell() {
  if (!publishableKey) {
    return <main style={{ maxWidth: 680, margin: '12vh auto', padding: 24, fontFamily: 'sans-serif' }}><h1>Customer shop sign-in is not configured</h1><p>Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> to the root <code>.env</code> file, then restart Vite.</p></main>;
  }
  return <ClerkProvider publishableKey={publishableKey}><ShopApp /></ClerkProvider>;
}
