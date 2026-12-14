'use client';

import React from 'react';
import { MenuItem } from '../../lib/types';
import { Clock, Plus, AlertCircle } from 'lucide-react';

interface FoodItemCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export const FoodItemCard: React.FC<FoodItemCardProps> = ({ item, onSelect }) => {
  const hasOptions = item.option_groups && item.option_groups.length > 0;

  return (
    <div
      onClick={() => item.is_available && onSelect(item)}
      className={`group relative bg-white rounded-2xl p-3 sm:p-4 border transition-all duration-200 flex gap-3 sm:gap-4 items-start ${
        item.is_available
          ? 'border-stone-200/80 shadow-xs hover:shadow-md hover:border-orange-200 cursor-pointer'
          : 'border-gray-200 bg-gray-50/70 opacity-60 cursor-not-allowed'
      }`}
    >
      {/* Food Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {/* Veg / Non-veg indicator */}
          <span
            className={`w-4 h-4 rounded-sm border flex items-center justify-center p-0.5 ${
              item.food_type === 'veg'
                ? 'border-green-600'
                : item.food_type === 'non-veg'
                ? 'border-red-600'
                : 'border-amber-600'
            }`}
            title={item.food_type.toUpperCase()}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                item.food_type === 'veg'
                  ? 'bg-green-600'
                  : item.food_type === 'non-veg'
                  ? 'bg-red-600'
                  : 'bg-amber-600'
              }`}
            />
          </span>

          <h3 className="font-bold text-gray-900 text-base sm:text-lg group-hover:text-orange-700 transition-colors line-clamp-1">
            {item.name}
          </h3>
        </div>

        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="text-base sm:text-lg font-extrabold text-gray-900">
            ₹{item.price}
          </span>
          {item.preparation_time && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              {item.preparation_time}m
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed mb-3">
          {item.description}
        </p>

        {hasOptions && item.is_available && (
          <span className="inline-block text-[11px] font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
            Customizable
          </span>
        )}
      </div>

      {/* Image & Action Button */}
      <div className="relative shrink-0 flex flex-col items-center">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 relative">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
              No Image
            </div>
          )}

          {!item.is_available && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center text-white text-center p-1">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-red-600 px-1.5 py-0.5 rounded">
                Unavailable
              </span>
            </div>
          )}
        </div>

        {/* Add / Customize Button */}
        {item.is_available ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            className="mt-2 w-full py-1.5 px-3 rounded-lg text-xs font-bold bg-white text-orange-600 border border-orange-300 hover:bg-orange-600 hover:text-white shadow-xs transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{hasOptions ? 'Customise' : 'Add'}</span>
          </button>
        ) : (
          <div className="mt-2 text-[11px] text-gray-400 flex items-center gap-1 font-medium">
            <AlertCircle className="w-3 h-3 text-gray-400" />
            <span>Sold Out</span>
          </div>
        )}
      </div>
    </div>
  );
};
