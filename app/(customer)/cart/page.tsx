'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CustomerNavbar } from '../../../components/customer/CustomerNavbar';
import { useCart } from '../../../lib/context/CartContext';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Utensils,
  Receipt,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    tableNumber,
    customerSessionId,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    tax,
    total,
    addOrderId,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handlePlaceOrder = async () => {
    if (!tableNumber) {
      setSubmitError('Table number is missing. Please scan your table QR code.');
      return;
    }

    if (items.length === 0) {
      setSubmitError('Your cart is empty. Please add items before placing an order.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Prepare payload with selected option IDs for server-side price validation
      const payload = {
        table_number: tableNumber,
        customer_name: customerName.trim() || undefined,
        customer_session_id: customerSessionId,
        customer_note: customerNote.trim() || undefined,
        items: items.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          special_instruction: item.special_instruction,
          selected_option_ids: item.selected_options.map((opt) => opt.option_id),
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to place order');
      }

      // Order created successfully
      const createdOrder = data.order;
      addOrderId(createdOrder.order_number);
      clearCart();

      // Navigate to order tracking page
      router.push(`/order/${createdOrder.order_number}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to place order';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-20">
      <CustomerNavbar />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Page Title & Back Button */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-orange-600 transition-colors bg-white px-3 py-2 rounded-xl border border-stone-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Add More Items</span>
          </Link>

          {tableNumber && (
            <div className="flex items-center gap-1.5 bg-orange-100 text-orange-900 border border-orange-200 px-3 py-1 rounded-full text-xs font-black">
              <span>Ordering for Table {tableNumber}</span>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty Cart State */
          <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 shadow-xs my-8">
            <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
              You haven't added any items to your order yet. Explore our delicious menu to get started!
            </p>
            <Link
              href={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md transition-all"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Error Banner */}
            {submitError && (
              <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Cart Items List */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs">
              <h2 className="text-base font-extrabold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center justify-between">
                <span>Selected Items ({items.length})</span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-red-600 hover:text-red-700 font-bold"
                >
                  Clear All
                </button>
              </h2>

              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      {/* Item Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center p-0.5 ${
                              item.food_type === 'veg' ? 'border-green-600' : 'border-red-600'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.food_type === 'veg' ? 'bg-green-600' : 'bg-red-600'
                              }`}
                            />
                          </span>
                          <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                            {item.name}
                          </h3>
                        </div>

                        {/* Selected Customizations (Spice, Crispiness, Add-ons) */}
                        {item.selected_options.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.selected_options.map((opt, i) => (
                              <span
                                key={i}
                                className="inline-block text-[11px] bg-orange-50 text-orange-800 px-2 py-0.5 rounded-md font-semibold border border-orange-100"
                              >
                                {opt.group_name}: {opt.option_name}
                                {opt.additional_price > 0 && ` (+₹${opt.additional_price})`}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Special Instruction */}
                        {item.special_instruction && (
                          <p className="text-xs text-gray-500 italic mt-1 bg-stone-50 p-1.5 rounded-lg border border-stone-100">
                            Note: {item.special_instruction}
                          </p>
                        )}

                        <div className="text-sm font-extrabold text-gray-900 mt-2">
                          ₹{item.item_total}
                        </div>
                      </div>

                      {/* Quantity Stepper & Remove */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-stone-50 border border-stone-200 rounded-xl p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-stone-200 text-gray-700"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-bold text-xs text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-stone-200 text-gray-700"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Customer Details & Kitchen Note */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs space-y-4">
              <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                Order Notes &amp; Info
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="E.g., Rahul / Priya"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  maxLength={50}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Kitchen Note / Delivery Request (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="E.g., Please bring cutlery, water bottles first"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  maxLength={200}
                />
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-xs">
              <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-600" />
                <span>Bill Summary</span>
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span className="font-semibold text-gray-900">₹{tax}</span>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
                  <div>
                    <span className="text-base font-extrabold text-gray-900 block">Grand Total</span>
                    <span className="text-[11px] text-gray-500">Pay directly at table after meal</span>
                  </div>
                  <span className="text-2xl font-black text-orange-600">₹{total}</span>
                </div>
              </div>
            </div>

            {/* Place Order CTA Button */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handlePlaceOrder}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-base shadow-xl hover:shadow-orange-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending to Kitchen...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Confirm &amp; Place Order (Table {tableNumber})</span>
                  </>
                )}
              </button>

              <div className="text-center">
                <Link
                  href={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`}
                  className="text-xs font-bold text-gray-500 hover:text-orange-700"
                >
                  + Add More Items
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
