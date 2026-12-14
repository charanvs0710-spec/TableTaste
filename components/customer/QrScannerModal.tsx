'use client';

import React, { useEffect, useRef, useState, useCallback, useId } from 'react';
import { useRouter } from 'next/navigation';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { Camera, X, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useCart } from '../../lib/context/CartContext';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Safely stop and clear an Html5Qrcode instance.
 * - stop() only returns a Promise when the scanner is actively running.
 * - clear() ALWAYS returns void.
 */
async function safeStopScanner(scanner: Html5Qrcode | null): Promise<void> {
  if (!scanner) return;

  try {
    const state = scanner.getState();
    if (
      state === Html5QrcodeScannerState.SCANNING ||
      state === Html5QrcodeScannerState.PAUSED
    ) {
      await scanner.stop();
    }
  } catch {
    // Ignore stop errors (e.g. camera already released)
  }

  try {
    scanner.clear();
  } catch {
    // clear() is synchronous — ignore edge-case errors if container was detached
  }
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { setTableNumber } = useCart();

  // Unique DOM id per modal instance so multiple mounted nav/missing-state modals never collide
  const rawId = useId();
  const containerId = `qr-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const [scanError, setScanError] = useState<string | null>(null);
  const [successTable, setSuccessTable] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const cleaningUpRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  /** Stop and clear the current scanner instance exactly once. */
  const cleanupScanner = useCallback(async () => {
    if (cleaningUpRef.current) return;
    cleaningUpRef.current = true;

    const scanner = scannerRef.current;
    scannerRef.current = null;

    await safeStopScanner(scanner);
    cleaningUpRef.current = false;
  }, []);

  const processScannedText = useCallback(
    (decodedText: string) => {
      try {
        let tableNum: number | null = null;

        if (decodedText.includes('table=')) {
          const match = decodedText.match(/table=(\d+)/);
          if (match && match[1]) tableNum = parseInt(match[1], 10);
        } else {
          const num = parseInt(decodedText.trim(), 10);
          if (!isNaN(num)) tableNum = num;
        }

        if (tableNum && tableNum >= 1 && tableNum <= 10) {
          setSuccessTable(tableNum);
          setTableNumber(tableNum);

          cleanupScanner().then(() => {
            setTimeout(() => {
              onCloseRef.current();
              router.push(`/menu?table=${tableNum}`);
            }, 700);
          });
        } else {
          setScanError(
            `"${decodedText.substring(0, 50)}" is not a valid Spice Garden table QR code.`
          );
        }
      } catch (err) {
        console.error(err);
        setScanError('Failed to parse QR code. Please try again.');
      }
    },
    [cleanupScanner, router, setTableNumber]
  );

  const processScannedTextRef = useRef(processScannedText);
  processScannedTextRef.current = processScannedText;

  useEffect(() => {
    if (!isOpen) {
      cleanupScanner();
      setIsScanning(false);
      setScanError(null);
      setSuccessTable(null);
      return;
    }

    let cancelled = false;

    const startScanner = async () => {
      await new Promise((r) => setTimeout(r, 200));
      if (cancelled) return;

      setScanError(null);

      let html5QrCode: Html5Qrcode;
      try {
        html5QrCode = new Html5Qrcode(containerId);
      } catch (err) {
        console.error('Failed to create Html5Qrcode instance:', err);
        if (!cancelled) {
          setScanError('Could not initialise the QR scanner. Please reload and try again.');
        }
        return;
      }

      if (cancelled) {
        await safeStopScanner(html5QrCode);
        return;
      }

      scannerRef.current = html5QrCode;

      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 }, aspectRatio: 1.0 },
          (decodedText) => {
            if (!cancelled) processScannedTextRef.current(decodedText);
          },
          () => {
            // Non-detection frame
          }
        );

        if (!cancelled) setIsScanning(true);
      } catch (err: unknown) {
        if (cancelled) return;

        scannerRef.current = null;
        await safeStopScanner(html5QrCode);

        const msg = err instanceof Error ? err.message : String(err);
        const isPermissionDenied =
          msg.includes('NotAllowedError') ||
          msg.includes('Permission') ||
          msg.includes('permission');

        setScanError(
          isPermissionDenied
            ? 'Camera permission was denied. Please tap Allow in your browser, then re-open this scanner. Alternatively, upload a QR image below.'
            : 'Could not access camera on this device. You can upload a saved QR image instead.'
        );
        setIsScanning(false);
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      cleanupScanner();
      setIsScanning(false);
    };
  }, [isOpen, containerId, cleanupScanner]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanError(null);

    let scanner = scannerRef.current;
    let ownedScanner = false;

    if (!scanner) {
      try {
        scanner = new Html5Qrcode(containerId);
        ownedScanner = true;
      } catch {
        setScanError('Could not create scanner for image reading. Please try again.');
        return;
      }
    }

    try {
      const decodedText = await scanner.scanFile(file, /* showImage */ true);
      processScannedTextRef.current(decodedText);
    } catch {
      setScanError('No valid QR code found in this image. Please try another image.');
    } finally {
      if (ownedScanner) {
        await safeStopScanner(scanner);
      }
      e.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-stone-900 rounded-3xl overflow-hidden border border-stone-800 shadow-2xl flex flex-col text-white">
        {/* Header */}
        <div className="p-4 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-orange-500" />
            <span className="font-extrabold text-base">Scan Table QR Code</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewfinder */}
        <div className="relative p-6 flex flex-col items-center justify-center min-h-[320px] bg-black">
          {/* Keep the Html5Qrcode host div mounted and completely empty of React children
              so Html5Qrcode's direct DOM mutations never conflict with React reconciliation. */}
          <div
            className={`relative w-full max-w-[280px] h-[280px] rounded-2xl overflow-hidden border-2 border-orange-500/50 bg-stone-950 ${
              successTable ? 'hidden' : 'block'
            }`}
          >
            <div id={containerId} className="w-full h-full" />

            {!isScanning && !scanError && (
              <div className="absolute inset-0 text-center p-4 text-xs text-stone-400 flex flex-col items-center justify-center gap-2 pointer-events-none">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <span>Accessing camera…</span>
              </div>
            )}

            {isScanning && (
              <div className="absolute inset-4 pointer-events-none border border-orange-400/40 rounded-2xl flex items-center">
                <div className="w-full h-0.5 bg-orange-500 shadow-[0_0_8px_#f97316] animate-pulse" />
              </div>
            )}
          </div>

          {successTable && (
            <div className="flex flex-col items-center justify-center py-10">
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mb-3 animate-bounce" />
              <h3 className="text-xl font-black text-white">Table {successTable} Detected!</h3>
              <p className="text-xs text-stone-400 mt-1">Opening your table menu…</p>
            </div>
          )}

          {scanError && (
            <div className="mt-4 p-3 bg-red-950/80 border border-red-800 rounded-xl text-xs text-red-200 flex items-start gap-2 max-w-sm">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-950 border-t border-stone-800 space-y-3">
          <p className="text-xs text-stone-400 text-center">
            Point your camera at the QR code sticker on your table
          </p>

          <div className="flex items-center justify-center">
            <label className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold cursor-pointer transition-colors border border-stone-700">
              <Upload className="w-3.5 h-3.5 text-orange-400" />
              <span>Upload QR Image Instead</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
