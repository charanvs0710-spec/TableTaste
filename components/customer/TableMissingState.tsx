'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { QrCode, AlertTriangle, ArrowRight, Camera } from 'lucide-react';
import { useCart } from '../../lib/context/CartContext';
import { QrScannerModal } from './QrScannerModal';

export const TableMissingState: React.FC = () => {
  const { setTableNumber } = useCart();
  const [showScanner, setShowScanner] = useState(false);

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-orange-100 shadow-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-4">
          <QrCode className="w-8 h-8" />
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-2">
          Table Not Detected
        </h2>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 mb-6 text-amber-900 text-sm font-medium flex items-center gap-2 text-left">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Please scan the QR code on your restaurant table.</span>
        </div>

        <p className="text-xs sm:text-sm text-gray-500 mb-6 leading-relaxed">
          Each dining table has a unique QR code that links your order to the kitchen.
        </p>

        {/* In-App Camera Scanner CTA */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Camera className="w-5 h-5" />
            <span>Open Camera Scanner</span>
          </button>
        </div>

        {/* Development & Testing Helper */}
        <div className="pt-4 border-t border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
            Quick Select Table for Testing:
          </p>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((tableNum) => (
              <Link
                key={tableNum}
                href={`/menu?table=${tableNum}`}
                onClick={() => setTableNumber(tableNum)}
                className="py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-orange-600 hover:text-white transition-colors border border-stone-200 flex items-center justify-center"
              >
                T{tableNum}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Link
            href="/staff/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-orange-600 transition-colors"
          >
            <span>Are you restaurant staff? Log in here</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <QrScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
      />
    </div>
  );
};
