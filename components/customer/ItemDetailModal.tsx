'use client';

import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem, SelectedOptionSnapshot } from '../../lib/types';
import { X, Plus, Minus, Check, AlertCircle } from 'lucide-react';
import { useCart } from '../../lib/context/CartContext';

interface ItemDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ item, onClose }) => {
  const { addToCart } = useCart();

  // Selected options state: mapping optionGroupId -> array of optionIds
  const [selectedOptions, setSelectedOptions] = useState<{ [groupId: string]: string[] }>({});
  const [quantity, setQuantity] = useState(1);
  const [specialInstruction, setSpecialInstruction] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize defaults when item changes
  useEffect(() => {
    if (!item) return;

    setQuantity(1);
    setSpecialInstruction('');
    setErrorMessage(null);

    const initialSelections: { [groupId: string]: string[] } = {};

    if (item.option_groups) {
      item.option_groups.forEach((grp) => {
        // If single choice and required, preselect the first available option for great UX
        if (grp.is_required && !grp.allow_multiple && grp.options.length > 0) {
          const firstAvailable = grp.options.find((o) => o.is_available);
          if (firstAvailable) {
            initialSelections[grp.id] = [firstAvailable.id];
          }
        } else {
          initialSelections[grp.id] = [];
        }
      });
    }

    setSelectedOptions(initialSelections);
  }, [item]);

  if (!item) return null;

  const handleSingleSelect = (groupId: string, optionId: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [groupId]: [optionId],
    }));
    setErrorMessage(null);
  };

  const handleMultiSelect = (groupId: string, optionId: string) => {
    setSelectedOptions((prev) => {
      const current = prev[groupId] || [];
      const exists = current.includes(optionId);
      return {
        ...prev,
        [groupId]: exists ? current.filter((id) => id !== optionId) : [...current, optionId],
      };
    });
    setErrorMessage(null);
  };

  // Calculate dynamic unit price
  let additionalTotal = 0;
  const snapshotList: SelectedOptionSnapshot[] = [];

  if (item.option_groups) {
    item.option_groups.forEach((grp) => {
      const selectedIds = selectedOptions[grp.id] || [];
      selectedIds.forEach((optId) => {
        const opt = grp.options.find((o) => o.id === optId);
        if (opt) {
          additionalTotal += opt.additional_price;
          snapshotList.push({
            option_id: opt.id,
            option_name: opt.name,
            additional_price: opt.additional_price,
            group_name: grp.name,
          });
        }
      });
    });
  }

  const unitPrice = item.price + additionalTotal;
  const grandTotal = unitPrice * quantity;

  const handleAddToCart = () => {
    // Validate required option groups
    if (item.option_groups) {
      for (const grp of item.option_groups) {
        if (grp.is_required) {
          const selections = selectedOptions[grp.id] || [];
          if (selections.length === 0) {
            setErrorMessage(`Please select an option for "${grp.name}".`);
            return;
          }
        }
      }
    }

    // Generate unique ID based on item ID and selected option IDs to group identical items in cart
    const sortedOptionIds = snapshotList.map((s) => s.option_id).sort().join('-');
    const cartItemId = `${item.id}_${sortedOptionIds}_${encodeURIComponent(specialInstruction.trim().toLowerCase())}`;

    const cartItem: CartItem = {
      id: cartItemId,
      menu_item_id: item.id,
      name: item.name,
      base_price: item.price,
      quantity,
      food_type: item.food_type,
      image_url: item.image_url,
      selected_options: snapshotList,
      special_instruction: specialInstruction.trim() || undefined,
      item_total: grandTotal,
    };

    addToCart(cartItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-gray-700 shadow-md flex items-center justify-center transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scrollable Content */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
          {/* Header & Image */}
          {item.image_url && (
            <div className="relative h-48 sm:h-56 -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 overflow-hidden bg-stone-100">
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider mb-1 ${
                    item.food_type === 'veg' ? 'bg-green-600' : 'bg-red-600'
                  }`}
                >
                  {item.food_type}
                </span>
                <h2 className="text-xl sm:text-2xl font-black">{item.name}</h2>
              </div>
            </div>
          )}

          {!item.image_url && (
            <div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider mb-1 ${
                  item.food_type === 'veg' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {item.food_type}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900">{item.name}</h2>
            </div>
          )}

          <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>

          <div className="text-lg font-bold text-gray-900">
            Base Price: <span className="text-orange-600">₹{item.price}</span>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Option Groups */}
          {item.option_groups && item.option_groups.length > 0 && (
            <div className="space-y-6 divide-y divide-gray-100">
              {item.option_groups.map((grp) => {
                const selected = selectedOptions[grp.id] || [];

                return (
                  <div key={grp.id} className="pt-4 first:pt-0">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm sm:text-base">
                          {grp.name}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {grp.allow_multiple ? 'Choose any that apply' : 'Select one option'}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          grp.is_required
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {grp.is_required ? 'Required' : 'Optional'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {grp.options.map((opt) => {
                        const isChecked = selected.includes(opt.id);

                        return (
                          <button
                            type="button"
                            key={opt.id}
                            disabled={!opt.is_available}
                            onClick={() =>
                              grp.allow_multiple
                                ? handleMultiSelect(grp.id, opt.id)
                                : handleSingleSelect(grp.id, opt.id)
                            }
                            className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                              !opt.is_available
                                ? 'opacity-40 bg-gray-50 border-gray-200 cursor-not-allowed'
                                : isChecked
                                ? 'border-orange-500 bg-orange-50/70 text-orange-950 font-bold shadow-xs'
                                : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                                  isChecked
                                    ? 'bg-orange-600 border-orange-600 text-white'
                                    : 'border-gray-300 bg-white'
                                }`}
                              >
                                {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className="text-sm">{opt.name}</span>
                            </div>

                            {opt.additional_price > 0 && (
                              <span className="text-xs font-semibold text-orange-700 bg-orange-100/60 px-2 py-0.5 rounded">
                                +₹{opt.additional_price}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Special Instruction */}
          <div className="pt-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Special Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={specialInstruction}
              onChange={(e) => setSpecialInstruction(e.target.value)}
              placeholder="E.g., Less spicy, no coriander, extra napkins"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              maxLength={200}
            />
          </div>
        </div>

        {/* Modal Footer / Add to Cart Bar */}
        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 flex items-center gap-3">
          {/* Quantity Stepper */}
          <div className="flex items-center bg-white border border-stone-200 rounded-xl p-1 shadow-xs shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-stone-100 text-gray-700 active:scale-95 transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-gray-900 text-sm">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-stone-100 text-gray-700 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3.5 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-md active:scale-98 transition-all flex items-center justify-between text-sm sm:text-base"
          >
            <span>Add to Cart</span>
            <span>₹{grandTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
