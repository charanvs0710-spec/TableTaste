'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStaffAuth } from '../../../lib/context/StaffAuthContext';
import { Utensils, Lock, Mail, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function StaffLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useStaffAuth();

  const [email, setEmail] = useState('staff@spicegarden.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      router.push('/staff/orders');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        router.push('/staff/orders');
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-stone-800 border border-stone-700 rounded-3xl p-6 sm:p-8 shadow-2xl">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-orange-600 flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-orange-600/30">
            <Utensils className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white">Spice Garden Restaurant</h1>
          <p className="text-xs text-stone-400 mt-1 uppercase tracking-wider font-semibold">
            Staff &amp; Kitchen Portal
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs font-semibold mb-6">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@spicegarden.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Helper Box */}
        <div className="mt-6 pt-5 border-t border-stone-700/80 text-xs text-stone-400">
          <p className="font-bold text-stone-300 uppercase tracking-wider mb-1.5">
            Default Demo Credentials:
          </p>
          <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-700 space-y-1 font-mono text-[11px]">
            <div>Email: <span className="text-orange-400">staff@spicegarden.com</span></div>
            <div>Password: <span className="text-orange-400">admin123</span></div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/menu?table=1"
            className="text-xs text-stone-400 hover:text-orange-400 font-semibold transition-colors"
          >
            ← Switch to Customer View
          </Link>
        </div>
      </div>
    </div>
  );
}
