import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '../lib/context/CartContext';
import { StaffAuthProvider } from '../lib/context/StaffAuthContext';

export const metadata: Metadata = {
  title: 'TableTaste - Spice Garden Restaurant',
  description: 'QR-Code Dine-In Ordering for Spice Garden Restaurant',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 text-stone-900 selection:bg-orange-500 selection:text-white">
        <StaffAuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </StaffAuthProvider>
      </body>
    </html>
  );
}
