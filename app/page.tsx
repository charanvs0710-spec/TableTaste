'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Utensils, QrCode, Shield, ArrowRight, Sparkles, Camera } from 'lucide-react';
import { QrScannerModal } from '../components/customer/QrScannerModal';

export default function HomePage() {
  const [showScanner, setShowScanner] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-stone-50 to-amber-50/30 flex flex-col justify-between">
      {/* Top Banner */}
      <header className="px-6 py-5 max-w-5xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <span className="font-black text-xl text-gray-900 tracking-tight">TableTaste</span>
            <span className="text-xs text-orange-700 block font-semibold">Spice Garden Restaurant</span>
          </div>
        </div>

        <Link
          href="/staff/login"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-gray-700 hover:text-orange-700 bg-white border border-stone-200 shadow-2xs hover:shadow-xs transition-all"
        >
          <Shield className="w-4 h-4 text-orange-600" />
          <span>Staff Portal</span>
        </Link>
      </header>

      {/* Hero Content */}
      <main className="max-w-2xl mx-auto px-6 py-8 text-center flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold mb-5 border border-orange-200">
          <Sparkles className="w-3.5 h-3.5 text-orange-600" />
          <span>QR-Code Dine-In Experience</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-gray-950 tracking-tight leading-tight sm:leading-tight mb-4">
          Scan, Customize &amp; Enjoy at Your Table
        </h1>

        <p className="text-base sm:text-lg text-gray-600 max-w-lg mb-8 leading-relaxed">
          Welcome to <strong className="text-gray-900 font-bold">Spice Garden Restaurant</strong>. Scan your table QR code to explore our delicious menu, customize your dishes, and track your order in real time.
        </p>

        {/* Scan Table QR Button */}
        <div className="w-full max-w-md mb-8">
          <button
            type="button"
            onClick={() => setShowScanner(true)}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black text-base shadow-xl hover:shadow-orange-500/25 active:scale-98 transition-all flex items-center justify-center gap-2.5"
          >
            <Camera className="w-5 h-5" />
            <span>Scan Table QR Code (Camera)</span>
          </button>
        </div>

        {/* Quick Table Selector for Testing */}
        <div className="w-full bg-white rounded-3xl p-6 sm:p-7 border border-orange-100 shadow-xl mb-6 text-left">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-orange-600" />
              <h2 className="font-extrabold text-gray-900 text-base sm:text-lg">
                Or Pick a Table to Test
              </h2>
            </div>
            <span className="text-xs font-semibold text-gray-500">10 Tables Active</span>
          </div>

          <p className="text-xs text-gray-500 mb-4">
            In the restaurant, customers scan the physical QR sticker on their table. Click any table below to test directly:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((tableNum) => (
              <Link
                key={tableNum}
                href={`/menu?table=${tableNum}`}
                className={`py-3 px-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  tableNum === 3
                    ? 'bg-orange-500 text-white border-orange-600 font-black shadow-md ring-2 ring-orange-200'
                    : 'bg-stone-50 hover:bg-orange-50 hover:border-orange-300 text-gray-800 font-bold border-stone-200'
                }`}
              >
                <span className="text-xs opacity-80 uppercase">Table</span>
                <span className="text-xl leading-none">{tableNum}</span>
                {tableNum === 3 && (
                  <span className="text-[10px] bg-white text-orange-700 px-1.5 py-0.2 rounded-full font-bold">
                    Test Table
                  </span>
                )}
              </Link>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
            <Link
              href="/menu?table=3"
              className="w-full py-3.5 px-4 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Instant Test as Table 3</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Staff Quick Link */}
        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
          <span>Restaurant Staff:</span>
          <Link
            href="/staff/orders"
            className="text-orange-700 font-bold hover:underline inline-flex items-center gap-1"
          >
            Go to Kitchen &amp; Order Dashboard <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-400">
        TableTaste MVP • Spice Garden Restaurant • 42 MG Road, Bengaluru
      </footer>

      {/* QR Camera Scanner Modal */}
      <QrScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
      />
    </div>
  );
}
