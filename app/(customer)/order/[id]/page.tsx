'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CustomerNavbar } from '../../../../components/customer/CustomerNavbar';
import { OrderStatusProgress } from '../../../../components/customer/OrderStatusProgress';
import { useCart } from '../../../../lib/context/CartContext';
import { Order } from '../../../../lib/types';
import { isSupabaseConfigured, supabase } from '../../../../lib/supabase/client';
import {
  Utensils,
  PlusCircle,
  Receipt,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  History,
} from 'lucide-react';

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.id as string;
  const { tableNumber, setTableNumber, customerSessionId, recentOrderIds } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [allSessionOrders, setAllSessionOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch current order details
  const fetchOrder = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      const data = await res.json();
      if (res.ok && data.order) {
        setOrder(data.order);
        if (data.order.table_number) {
          setTableNumber(data.order.table_number);
        }
      } else {
        setError(data.error || 'Order not found');
      }
    } catch (err) {
      console.error('Failed to poll order status', err);
      if (!isSilent) setError('Failed to connect to restaurant server');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [orderId, setTableNumber]);

  // Fetch all orders for this customer session to display multi-order history
  const fetchSessionOrders = useCallback(async () => {
    if (!customerSessionId) return;
    try {
      const res = await fetch(`/api/orders?sessionId=${customerSessionId}`);
      const data = await res.json();
      if (data.orders) {
        setAllSessionOrders(data.orders);
      }
    } catch (e) {
      console.error(e);
    }
  }, [customerSessionId]);

  useEffect(() => {
    fetchOrder();
    fetchSessionOrders();

    // Supabase Realtime subscription if available
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
    if (isSupabaseConfigured && supabase) {
      try {
        channel = supabase
          .channel(`order_updates_${orderId}`)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'orders',
              filter: `order_number=eq.${orderId}`,
            },
            (payload) => {
              if (payload.new) {
                setOrder((prev) => (prev ? { ...prev, ...payload.new } : null));
              }
            }
          )
          .subscribe();
      } catch (err) {
        console.warn('Realtime channel error, polling fallback active', err);
      }
    }

    // Lightweight polling fallback every 3.5 seconds
    const interval = setInterval(() => {
      fetchOrder(true);
      fetchSessionOrders();
    }, 3500);

    return () => {
      clearInterval(interval);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [orderId, fetchOrder, fetchSessionOrders]);

  const activeTable = order?.table_number || tableNumber;

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      <CustomerNavbar />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-9 h-9 animate-spin text-orange-600 mb-2" />
            <p className="text-sm font-semibold">Loading your order status...</p>
          </div>
        ) : error || !order ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-red-200 shadow-xs my-8">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h2>
            <p className="text-sm text-gray-500 mb-6">{error || 'Could not locate this order.'}</p>
            <Link
              href={`/menu${activeTable ? `?table=${activeTable}` : ''}`}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-orange-600 text-white font-bold text-sm"
            >
              Return to Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Confirmation Header Banner */}
            <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-green-100 text-green-800 border border-green-200 mb-2">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Order Placed Successfully</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
                    Order #{order.order_number}
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">
                    Placed at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Table {order.table_number}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => fetchOrder(false)}
                  disabled={isRefreshing}
                  className="p-2.5 rounded-xl border border-stone-200 text-gray-600 hover:text-orange-600 hover:bg-stone-50 transition-colors"
                  title="Refresh status"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-orange-600' : ''}`} />
                </button>
              </div>
            </div>

            {/* Visual Progress Stepper (New -> Accepted -> Preparing -> Ready -> Served) */}
            <OrderStatusProgress status={order.status} />

            {/* Add More Items CTA Button */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-5 sm:p-6 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-lg text-white">Want to order more food or drinks?</h3>
                <p className="text-xs text-orange-100 mt-0.5">
                  Order additional items anytime. They will be linked to Table {order.table_number}.
                </p>
              </div>

              <Link
                href={`/menu?table=${order.table_number}`}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white text-orange-700 font-extrabold text-sm shadow-md hover:bg-orange-50 active:scale-95 transition-all text-center flex items-center justify-center gap-2 shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add More Items</span>
              </Link>
            </div>

            {/* Order Items Breakdown */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs">
              <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-orange-600" />
                <span>Items in this Order</span>
              </h2>

              <div className="divide-y divide-gray-100">
                {order.items?.map((item, idx) => (
                  <div key={item.id || idx} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-stone-100 text-stone-800 text-xs font-bold flex items-center justify-center">
                            {item.quantity}×
                          </span>
                          <span className="font-bold text-gray-900 text-sm sm:text-base">
                            {item.item_name_snapshot}
                          </span>
                        </div>

                        {/* Snapshot Options (e.g. Extra Spicy, Extra Crispy) */}
                        {item.options && item.options.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1 pl-7">
                            {item.options.map((opt, oIdx) => (
                              <span
                                key={oIdx}
                                className="inline-block text-[11px] bg-orange-50 text-orange-800 px-2 py-0.5 rounded font-semibold border border-orange-100"
                              >
                                {opt.option_name_snapshot}
                                {opt.additional_price > 0 && ` (+₹${opt.additional_price})`}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.special_instruction && (
                          <p className="text-xs text-gray-500 italic mt-1 pl-7">
                            Instruction: {item.special_instruction}
                          </p>
                        )}
                      </div>

                      <span className="font-extrabold text-sm text-gray-900">
                        ₹{item.item_total}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Summary */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500 text-xs">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-500 text-xs">
                  <span>GST (5%)</span>
                  <span>₹{order.tax_amount}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-gray-100 font-extrabold text-gray-900 text-base">
                  <span>Total Amount</span>
                  <span className="text-xl font-black text-orange-600">₹{order.total_amount}</span>
                </div>
              </div>
            </div>

            {/* Session Orders History (If customer placed multiple orders for this table) */}
            {allSessionOrders.length > 1 && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs">
                <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <History className="w-4 h-4 text-orange-600" />
                  <span>All Orders for Table {order.table_number} Today</span>
                </h2>

                <div className="space-y-2">
                  {allSessionOrders.map((sessOrder) => (
                    <Link
                      key={sessOrder.id}
                      href={`/order/${sessOrder.order_number}`}
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        sessOrder.order_number === order.order_number
                          ? 'border-orange-500 bg-orange-50/50 font-bold'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono font-black text-gray-900">
                          #{sessOrder.order_number}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({sessOrder.items?.length || 0} items)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-stone-100 text-stone-700">
                          {sessOrder.status}
                        </span>
                        <span className="text-xs font-black text-orange-600">
                          ₹{sessOrder.total_amount}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
