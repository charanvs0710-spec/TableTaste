'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StaffNavbar } from '../../../components/staff/StaffNavbar';
import { useStaffAuth } from '../../../lib/context/StaffAuthContext';
import { Order } from '../../../lib/types';
import {
  ClipboardList,
  Clock,
  Utensils,
  BellRing,
  QrCode,
  ArrowRight,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

export default function StaffDashboardPage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useStaffAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/staff/login');
    }
  }, [isAuthenticated, loading, router]);

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const newOrders = orders.filter((o) => o.status === 'New');
  const preparingOrders = orders.filter((o) => o.status === 'Preparing');
  const readyOrders = orders.filter((o) => o.status === 'Ready');
  const activeTablesCount = new Set(
    orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status)).map((o) => o.table_number)
  ).size;

  return (
    <div className="min-h-screen bg-stone-100 pb-16">
      <StaffNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Restaurant Overview</h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Live metrics for Spice Garden Restaurant
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadData}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-gray-700 hover:bg-stone-50 transition-colors shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
              <span>Refresh</span>
            </button>

            <Link
              href="/staff/orders"
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Manage Orders Board</span>
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {/* New Orders */}
          <Link
            href="/staff/orders?status=New"
            className="bg-white rounded-2xl p-5 border border-blue-100 shadow-xs hover:shadow-md transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                New Orders
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-blue-900">{newOrders.length}</div>
            <span className="text-[11px] text-blue-600 mt-1 block">Awaiting kitchen review</span>
          </Link>

          {/* Preparing */}
          <Link
            href="/staff/orders?status=Preparing"
            className="bg-white rounded-2xl p-5 border border-amber-100 shadow-xs hover:shadow-md transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                In Kitchen
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-amber-900">{preparingOrders.length}</div>
            <span className="text-[11px] text-amber-600 mt-1 block">Being prepared now</span>
          </Link>

          {/* Ready */}
          <Link
            href="/staff/orders?status=Ready"
            className="bg-white rounded-2xl p-5 border border-emerald-100 shadow-xs hover:shadow-md transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Ready to Serve
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <BellRing className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-emerald-900">{readyOrders.length}</div>
            <span className="text-[11px] text-emerald-600 mt-1 block">Ready on pick-up counter</span>
          </Link>

          {/* Active Tables */}
          <Link
            href="/staff/tables"
            className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:shadow-md transition-all relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Active Tables
              </span>
              <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
                <QrCode className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black text-stone-900">{activeTablesCount} / 10</div>
            <span className="text-[11px] text-stone-500 mt-1 block">Dining tables active</span>
          </Link>
        </div>

        {/* Recent Orders Section */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <span>Recent Orders</span>
            </h2>

            <Link
              href="/staff/orders"
              className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-sm font-semibold">No orders placed yet.</p>
              <p className="text-xs mt-1">Orders will appear here in real time as customers order.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-800 font-black flex items-center justify-center text-sm shrink-0">
                      T{order.table_number}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">
                          Order #{order.order_number}
                        </span>
                        {order.customer_name && (
                          <span className="text-xs text-gray-500">
                            • {order.customer_name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {order.items?.map((i) => `${i.quantity}× ${i.item_name_snapshot}`).join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                        order.status === 'New'
                          ? 'bg-blue-100 text-blue-800'
                          : order.status === 'Preparing'
                          ? 'bg-amber-100 text-amber-800'
                          : order.status === 'Ready'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-800'
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-extrabold text-sm text-gray-900">
                      ₹{order.total_amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
