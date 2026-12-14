'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStaffAuth } from '../../lib/context/StaffAuthContext';
import {
  Utensils,
  LayoutDashboard,
  ClipboardList,
  BookOpen,
  FolderTree,
  QrCode,
  LogOut,
  User,
} from 'lucide-react';

export const StaffNavbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useStaffAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/staff/login');
  };

  const navLinks = [
    { href: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/staff/orders', label: 'Live Orders', icon: ClipboardList },
    { href: '/staff/menu', label: 'Menu Items', icon: BookOpen },
    { href: '/staff/categories', label: 'Categories', icon: FolderTree },
    { href: '/staff/tables', label: 'Tables & QR', icon: QrCode },
  ];

  return (
    <header className="sticky top-0 z-40 bg-stone-900 text-white border-b border-stone-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/staff/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-sm">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-base text-white tracking-tight">Spice Garden</span>
              <span className="text-[10px] text-orange-400 font-bold block uppercase tracking-wider">
                Staff Portal
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-stone-300 hover:text-white hover:bg-stone-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info & Logout */}
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-stone-300 bg-stone-800/80 px-3 py-1.5 rounded-xl border border-stone-700">
                <User className="w-3.5 h-3.5 text-orange-400" />
                <span className="font-semibold">{user.name}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-stone-300 hover:text-red-400 hover:bg-stone-800 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Links Row */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-1 border-t border-stone-800 no-scrollbar">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-orange-600 text-white'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
};
