'use client';

import React from 'react';
import { OrderStatus } from '../../lib/types';
import { Check, Clock, Utensils, CheckCircle2, BellRing, XCircle } from 'lucide-react';

interface OrderStatusProgressProps {
  status: OrderStatus;
}

const STEPS: { status: OrderStatus; label: string; description: string; icon: React.ElementType }[] = [
  { status: 'New', label: 'Order Placed', description: 'Sent to restaurant kitchen', icon: Clock },
  { status: 'Accepted', label: 'Accepted', description: 'Kitchen acknowledged order', icon: Check },
  { status: 'Preparing', label: 'Preparing', description: 'Chef is cooking your food', icon: Utensils },
  { status: 'Ready', label: 'Ready', description: 'Ready to be served to your table', icon: BellRing },
  { status: 'Served', label: 'Served', description: 'Enjoy your meal!', icon: CheckCircle2 },
];

export const OrderStatusProgress: React.FC<OrderStatusProgressProps> = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center my-4">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
        <h3 className="text-lg font-bold text-red-900">Order Cancelled</h3>
        <p className="text-sm text-red-700 mt-1">
          This order was cancelled by restaurant staff. Please contact staff at the counter.
        </p>
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.status === status);
  // Default to 0 if not found (or if Completed, show all completed)
  const activeIdx = status === 'Completed' ? STEPS.length : currentIdx !== -1 ? currentIdx : 0;

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200 shadow-xs my-4">
      {/* Active Status Badge Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-gray-500">
            Current Order Status
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                status === 'Ready'
                  ? 'bg-emerald-500 animate-ping'
                  : status === 'Preparing'
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-blue-500 animate-pulse'
              }`}
            />
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 capitalize">
              {status}
            </h2>
          </div>
        </div>

        <div
          className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
            status === 'New'
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : status === 'Accepted'
              ? 'bg-purple-50 text-purple-800 border-purple-200'
              : status === 'Preparing'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : status === 'Ready'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-stone-100 text-stone-800 border-stone-200'
          }`}
        >
          Step {Math.min(activeIdx + 1, STEPS.length)} of {STEPS.length}
        </div>
      </div>

      {/* Stepper Timeline */}
      <div className="relative">
        <div className="space-y-6">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isUpcoming = idx > activeIdx;
            const Icon = step.icon;

            return (
              <div key={step.status} className="relative flex items-start gap-4">
                {/* Connecting Line */}
                {idx < STEPS.length - 1 && (
                  <div
                    className={`absolute top-9 left-4.5 w-0.5 h-9 -ml-[1px] transition-colors ${
                      idx < activeIdx ? 'bg-orange-500' : 'bg-gray-200'
                    }`}
                  />
                )}

                {/* Step Circle */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10 transition-all ${
                    isCompleted
                      ? 'bg-orange-600 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-amber-500 text-white ring-4 ring-amber-100 shadow-md scale-110'
                      : 'bg-stone-100 text-stone-400 border border-stone-200'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1 pt-1">
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-sm sm:text-base font-bold transition-colors ${
                        isCurrent
                          ? 'text-orange-950 font-black'
                          : isCompleted
                          ? 'text-gray-900'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </h4>
                    {isCurrent && (
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        In Progress
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-0.5 ${
                      isCurrent ? 'text-gray-700 font-medium' : 'text-gray-500'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
