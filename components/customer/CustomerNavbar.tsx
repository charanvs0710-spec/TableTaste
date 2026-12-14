'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Utensils, Clock, Camera } from 'lucide-react';
import { useCart } from '../../lib/context/CartContext';
import { QrScannerModal } from './QrScannerModal';

export const CustomerNavbar: React.FC = () => {
  const { tableNumber, itemCount, recentOrderIds } = useCart();
  const [showScanner, setShowScanner] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Brand & Table */}
          <Link href={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`} className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-sm">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 leading-tight text-base sm:text-lg">
                Spice Garden
              </h1>
              <div className="flex items-center gap-1.5">
                {tableNumber ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200">
                    Table {tableNumber}
                  </span>
                ) : (
                  <span className="text-xs text-gray-500">Dine-in Order</span>
                )}
              </div>
            </div>
          </Link>

          {/* Action Buttons: Camera Scanner, Recent Orders & Cart */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-orange-50 hover:text-orange-700 border border-stone-200 transition-colors"
              title="Scan Table QR Code"
            >
              <Camera className="w-4 h-4 text-orange-600" />
              <span className="hidden sm:inline">Scan QR</span>
            </button>

            {recentOrderIds.length > 0 && (
              <Link
                href={`/order/${recentOrderIds[0]}`}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
                title="Track Active Order"
              >
                <Clock className="w-4 h-4 text-orange-600 animate-pulse" />
                <span className="hidden sm:inline">Active Order</span>
              </Link>
            )}

            <Link
              href="/cart"
              className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-orange-600 text-white hover:bg-orange-700 shadow-md transition-all active:scale-95"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-amber-400 text-gray-950 text-xs font-black ring-2 ring-white animate-bounce">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <QrScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
      />
    </>
  );
};
