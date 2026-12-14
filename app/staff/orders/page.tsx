'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { StaffNavbar } from '../../../components/staff/StaffNavbar';
import { Order, OrderStatus } from '../../../lib/types';
import {
  ClipboardList,
  Clock,
  Utensils,
  CheckCircle,
  BellRing,
  CheckCircle2,
  XCircle,
  Filter,
  ArrowUpDown,
  RefreshCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const STATUS_FILTERS: (OrderStatus | 'All')[] = [
  'All',
  'New',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
  'Completed',
  'Cancelled',
];

function StaffOrdersContent() {
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get('status') as OrderStatus) || 'All';

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<OrderStatus | 'All'>(initialFilter);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.orders) {
        setOrders(data.orders);
      }
    } catch (e) {
      console.error('Failed to load orders', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.order_number === orderId || o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (e) {
      console.error('Failed to update status', e);
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter & Sort
  const filteredOrders = orders
    .filter((order) => (selectedFilter === 'All' ? true : order.status === selectedFilter))
    .sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortBy === 'newest' ? timeB - timeA : timeA - timeB;
    });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Accepted':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Preparing':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Ready':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Served':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'Completed':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-20">
      <StaffNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-orange-600" />
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Live Orders Queue</h1>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Table-based live dine-in kitchen management. Updates automatically.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Sort Toggle */}
            <button
              onClick={() => setSortBy((s) => (s === 'newest' ? 'oldest' : 'newest'))}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-gray-700 shadow-2xs hover:bg-stone-50"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-orange-600" />
              <span>{sortBy === 'newest' ? 'Newest First' : 'Oldest First'}</span>
            </button>

            {/* Refresh */}
            <button
              onClick={fetchOrders}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-gray-700 shadow-2xs hover:bg-stone-50"
            >
              <RefreshCw className="w-3.5 h-3.5 text-orange-600" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'All'
                ? orders.length
                : orders.filter((o) => o.status === st).length;

            return (
              <button
                key={st}
                onClick={() => setSelectedFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedFilter === st
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 hover:bg-stone-200/80 border border-stone-200'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    selectedFilter === st
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orders Board */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-orange-600 mb-2" />
            <p className="text-sm font-semibold">Loading orders board...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 my-8">
            <ClipboardList className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-900">No Orders in this View</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              There are currently no orders with status "{selectedFilter}". When customers place orders from tables, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredOrders.map((order) => {
              const isUpdating = updatingId === order.order_number;

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-3xl p-5 border shadow-xs flex flex-col justify-between transition-all ${
                    order.status === 'New'
                      ? 'border-blue-300 ring-2 ring-blue-100 shadow-md'
                      : order.status === 'Preparing'
                      ? 'border-amber-300 ring-1 ring-amber-100'
                      : order.status === 'Ready'
                      ? 'border-emerald-300 ring-1 ring-emerald-100'
                      : 'border-stone-200'
                  }`}
                >
                  <div>
                    {/* Top Row: Table # & Order Number */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-11 rounded-2xl bg-orange-600 text-white font-black text-base flex flex-col items-center justify-center shadow-xs">
                          <span className="text-[9px] uppercase leading-none font-bold opacity-80">Table</span>
                          <span>{order.table_number}</span>
                        </div>
                        <div>
                          <div className="font-mono font-black text-gray-900 text-base">
                            #{order.order_number}
                          </div>
                          <div className="text-[11px] text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-extrabold border ${getStatusBadge(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* Customer Info & Note if provided */}
                    {(order.customer_name || order.customer_note) && (
                      <div className="bg-stone-50 rounded-xl p-2.5 mb-3 border border-stone-100 text-xs">
                        {order.customer_name && (
                          <div className="font-bold text-gray-800">
                            Customer: {order.customer_name}
                          </div>
                        )}
                        {order.customer_note && (
                          <div className="text-gray-600 italic mt-0.5">
                            "{order.customer_note}"
                          </div>
                        )}
                      </div>
                    )}

                    {/* Ordered Items List with Snapshots */}
                    <div className="space-y-2 mb-4">
                      {order.items?.map((item, idx) => (
                        <div key={item.id || idx} className="text-xs">
                          <div className="flex items-start justify-between font-bold text-gray-900">
                            <span className="flex-1">
                              {item.quantity}× {item.item_name_snapshot}
                            </span>
                            <span className="text-gray-700 ml-2">₹{item.item_total}</span>
                          </div>

                          {/* Snapshot Customization Options (Extra Spicy, Extra Crispy, etc.) */}
                          {item.options && item.options.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1 pl-2">
                              {item.options.map((opt, oIdx) => (
                                <span
                                  key={oIdx}
                                  className="inline-block text-[10px] font-bold bg-amber-50 text-amber-900 px-1.5 py-0.2 rounded border border-amber-200"
                                >
                                  {opt.option_name_snapshot}
                                  {opt.additional_price > 0 && ` (+₹${opt.additional_price})`}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.special_instruction && (
                            <div className="text-[10px] text-gray-500 italic mt-0.5 pl-2">
                              Note: {item.special_instruction}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total & Action Controls */}
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs text-gray-500 font-semibold">Total Amount</span>
                      <span className="text-base font-black text-gray-900">
                        ₹{order.total_amount}
                      </span>
                    </div>

                    {/* Status Action Buttons */}
                    <div className="space-y-1.5">
                      {order.status === 'New' && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(order.order_number, 'Accepted')}
                            className="py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(order.order_number, 'Preparing')}
                            className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1"
                          >
                            <Utensils className="w-3.5 h-3.5" />
                            <span>To Kitchen</span>
                          </button>
                        </div>
                      )}

                      {order.status === 'Accepted' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.order_number, 'Preparing')}
                          className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Utensils className="w-3.5 h-3.5" />
                          <span>Mark as Preparing</span>
                        </button>
                      )}

                      {order.status === 'Preparing' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.order_number, 'Ready')}
                          className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <BellRing className="w-3.5 h-3.5" />
                          <span>Mark as Ready</span>
                        </button>
                      )}

                      {order.status === 'Ready' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.order_number, 'Served')}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Served</span>
                        </button>
                      )}

                      {order.status === 'Served' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.order_number, 'Completed')}
                          className="w-full py-2 px-3 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                        >
                          <span>Complete Order</span>
                        </button>
                      )}

                      {/* Cancel Button */}
                      {!['Completed', 'Cancelled'].includes(order.status) && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => {
                            if (confirm(`Cancel Order #${order.order_number}?`)) {
                              handleStatusChange(order.order_number, 'Cancelled');
                            }
                          }}
                          className="w-full text-center text-[11px] font-bold text-gray-400 hover:text-red-600 transition-colors py-1"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function StaffOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        </div>
      }
    >
      <StaffOrdersContent />
    </Suspense>
  );
}
