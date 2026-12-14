'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { StaffNavbar } from '../../../components/staff/StaffNavbar';
import { RestaurantTable } from '../../../lib/types';
import {
  QrCode,
  Download,
  Printer,
  ExternalLink,
  Loader2,
  Wifi,
  Smartphone,
} from 'lucide-react';
import Link from 'next/link';

interface TableWithQr extends RestaurantTable {
  qrDataUrl?: string;
  qrUrl: string;
}

const LAN_IP = '172.24.199.15';

export default function StaffTablesPage() {
  const [tables, setTables] = useState<TableWithQr[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Hydration-safe URL state ─────────────────────────────────────────────
  // IMPORTANT: qrBaseUrl starts as '' on BOTH server and client so the initial
  // server-rendered HTML and the first client paint are identical.
  // We NEVER return a different JSX tree based on mount state — doing so causes
  // React to reconcile nodes that belong to different parents → removeChild crash.
  // Instead we keep ONE stable component tree and simply leave client-only
  // slots empty until the mount effect fires.
  const [qrBaseUrl, setQrBaseUrl] = useState('');

  useEffect(() => {
    // Runs only in the browser, after hydration is complete
    setQrBaseUrl(window.location.origin);
  }, []);

  const loadTables = async (base: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/tables');
      const data = await res.json();
      if (data.tables) {
        const cleanBase = base.replace(/\/+$/, '');
        const enriched = await Promise.all(
          data.tables.map(async (t: RestaurantTable) => {
            const url = `${cleanBase}/menu?table=${t.table_number}`;
            try {
              const qrDataUrl = await QRCode.toDataURL(url, {
                width: 320,
                margin: 2,
                color: { dark: '#1c1917', light: '#ffffff' },
              });
              return { ...t, qrDataUrl, qrUrl: url };
            } catch (err) {
              console.error('QR code error for table', t.table_number, err);
              return { ...t, qrUrl: url };
            }
          })
        );
        setTables(enriched);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Reload QR codes whenever the base URL changes (triggered after mount)
  useEffect(() => {
    if (qrBaseUrl) loadTables(qrBaseUrl);
  }, [qrBaseUrl]);

  const handleToggleTable = async (table: TableWithQr) => {
    const newActive = !table.is_active;
    try {
      const res = await fetch('/api/tables', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table_number: table.table_number, is_active: newActive }),
      });
      if (res.ok) {
        setTables((prev) =>
          prev.map((t) =>
            t.table_number === table.table_number ? { ...t, is_active: newActive } : t
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownload = (table: TableWithQr) => {
    if (!table.qrDataUrl) return;
    const a = document.createElement('a');
    a.href = table.qrDataUrl;
    a.download = `SpiceGarden_Table_${table.table_number}_QR.png`;
    a.click();
  };

  const handlePrint = () => {
    window.print();
  };

  // ── Single stable component tree (no early return with different structure) ──
  return (
    <div className="min-h-screen bg-stone-100 pb-20">
      {/* Always the same wrapper div — StaffNavbar is always inside print:hidden */}
      <div className="print:hidden">
        <StaffNavbar />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <QrCode className="w-6 h-6 text-orange-600" />
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
                Table &amp; QR Management
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Download and print table QR stickers for all 10 dining tables.
            </p>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-md transition-all self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Print All QR Cards</span>
          </button>
        </div>

        {/* ── QR Base Host Selection ──────────────────────────────── */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs mb-6 print:hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Smartphone className="w-4 h-4 text-orange-600" />
                <h3 className="font-extrabold text-gray-900 text-sm sm:text-base">
                  QR Code Destination URL
                </h3>
              </div>
              <p className="text-xs text-gray-500">
                Scanning with a real phone over Wi-Fi? Switch to your local Wi-Fi IP so the phone can reach this computer.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Localhost button — qrBaseUrl is '' on first render so no active highlight yet */}
              <button
                type="button"
                onClick={() => setQrBaseUrl(window.location.origin)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  qrBaseUrl && !qrBaseUrl.includes(LAN_IP)
                    ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200'
                }`}
              >
                {/* Show the actual origin once available; stable "Localhost" label before that */}
                Localhost{qrBaseUrl && !qrBaseUrl.includes(LAN_IP) ? ` (${qrBaseUrl})` : ''}
              </button>

              <button
                type="button"
                onClick={() => setQrBaseUrl(`http://${LAN_IP}:3000`)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                  qrBaseUrl.includes(LAN_IP)
                    ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                    : 'bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" />
                <span>Wi-Fi IP ({LAN_IP})</span>
              </button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs">
            <span className="font-semibold text-gray-400">Current QR URL Prefix:</span>
            <input
              type="text"
              value={qrBaseUrl}
              onChange={(e) => setQrBaseUrl(e.target.value)}
              placeholder="Preparing URL…"
              className="flex-1 max-w-md px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-orange-500 bg-stone-50"
            />
          </div>
        </div>

        {/* ── Printable header ───────────────────────────────────── */}
        <div className="hidden print:block text-center mb-8">
          <h1 className="text-3xl font-black text-gray-900">Spice Garden Restaurant</h1>
          <p className="text-sm text-gray-600">Table QR Codes for Contactless Dine-In Ordering</p>
        </div>

        {/* ── Tables Grid ────────────────────────────────────────── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 print:hidden">
            <Loader2 className="w-8 h-8 animate-spin text-orange-600 mb-2" />
            <p className="text-sm font-semibold">
              {qrBaseUrl ? 'Generating QR codes for 10 tables…' : 'Preparing QR URL…'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {tables.map((table) => (
              <div
                key={table.id}
                className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs flex flex-col items-center text-center print:border-2 print:border-gray-800 print:break-inside-avoid print:shadow-none print:m-4"
              >
                {/* Table Header */}
                <div className="w-full flex items-center justify-between mb-3 print:hidden">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      table.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {table.is_active ? 'Active' : 'Inactive'}
                  </span>

                  <button
                    onClick={() => handleToggleTable(table)}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-900"
                  >
                    {table.is_active ? 'Disable' : 'Enable'}
                  </button>
                </div>

                {/* Table Badge */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black text-xl flex items-center justify-center shadow-sm mb-3">
                  T{table.table_number}
                </div>

                <h3 className="font-black text-xl text-gray-900 mb-1">
                  Table {table.table_number}
                </h3>
                <p className="text-xs text-orange-700 font-bold uppercase tracking-wider mb-4">
                  Spice Garden Restaurant
                </p>

                {/* QR Code */}
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 shadow-2xs mb-4">
                  {table.qrDataUrl ? (
                    <img
                      src={table.qrDataUrl}
                      alt={`QR code for Table ${table.table_number}`}
                      className="w-44 h-44 object-contain"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-xs text-gray-400">
                      Generating QR…
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-gray-500 mb-4 font-mono break-all px-2">
                  {table.qrUrl}
                </p>

                {/* Actions */}
                <div className="w-full grid grid-cols-2 gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={() => handleDownload(table)}
                    className="py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>

                  <Link
                    href={`/menu?table=${table.table_number}`}
                    target="_blank"
                    className="py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Test URL</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
