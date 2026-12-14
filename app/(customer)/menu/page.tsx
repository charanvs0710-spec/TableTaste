'use client';

import React, { Suspense, useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { CustomerNavbar } from '../../../components/customer/CustomerNavbar';
import { CategoryNav } from '../../../components/customer/CategoryNav';
import { FoodItemCard } from '../../../components/customer/FoodItemCard';
import { ItemDetailModal } from '../../../components/customer/ItemDetailModal';
import { TableMissingState } from '../../../components/customer/TableMissingState';
import { useCart } from '../../../lib/context/CartContext';
import { Category, MenuItem } from '../../../lib/types';
import { Search, ShoppingBag, ArrowRight, Sparkles, Phone, MapPin, Loader2 } from 'lucide-react';
import Link from 'next/link';

function CustomerMenuContent() {
  const searchParams = useSearchParams();
  const { isLoaded, tableNumber, setTableNumber, itemCount, subtotal } = useCart();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [foodTypeFilter, setFoodTypeFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sync table parameter from URL
  useEffect(() => {
    const tableParam = searchParams.get('table');
    if (tableParam) {
      const parsed = parseInt(tableParam, 10);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 10) {
        setTableNumber(parsed);
      }
    }
  }, [searchParams, setTableNumber]);

  // Load menu items and categories from API
  useEffect(() => {
    async function loadMenu() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/menu');
        const data = await res.json();
        if (data.categories) setCategories(data.categories);
        if (data.items) setMenuItems(data.items);
      } catch (err) {
        console.error('Failed to load menu:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadMenu();
  }, []);

  // Filter items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category filter
      if (selectedCategoryId !== 'all' && item.category_id !== selectedCategoryId) {
        return false;
      }
      // Food type filter (veg / non-veg)
      if (foodTypeFilter === 'veg' && item.food_type !== 'veg') {
        return false;
      }
      if (foodTypeFilter === 'non-veg' && item.food_type === 'veg') {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc) return false;
      }
      return true;
    });
  }, [menuItems, selectedCategoryId, foodTypeFilter, searchQuery]);

  // Wait for localStorage hydration before deciding whether a table is missing
  if (!isLoaded && !searchParams.get('table')) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  // If no table number in URL or state, display the required missing table prompt
  if (!tableNumber && !searchParams.get('table')) {
    return <TableMissingState />;
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      {/* Top Navbar */}
      <CustomerNavbar />

      {/* Restaurant Hero / Header Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white px-4 py-6 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-black/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider text-orange-100 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Dine-In Menu
              </span>
              <span className="bg-white text-orange-800 px-3 py-0.5 rounded-full text-xs font-extrabold shadow-xs">
                Table {tableNumber}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Spice Garden Restaurant
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-orange-100 mt-2 font-medium">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                42 MG Road, Bengaluru
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                +91 98765 43210
              </span>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-xs text-orange-100 block">Fast Table Service</span>
            <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded-xl inline-block mt-1">
              Fresh &amp; Cooked to Order
            </span>
          </div>
        </div>
      </div>

      {/* Search Bar & Veg Filters */}
      <div className="max-w-4xl mx-auto px-4 pt-4 pb-2">
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes (e.g. Gobi Manchurian, Noodles)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Veg / Non-Veg Toggles */}
          <div className="flex items-center bg-white border border-stone-200 rounded-2xl p-1 shadow-2xs shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setFoodTypeFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                foodTypeFilter === 'all'
                  ? 'bg-orange-600 text-white shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFoodTypeFilter('veg')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                foodTypeFilter === 'veg'
                  ? 'bg-green-600 text-white shadow-2xs'
                  : 'text-gray-600 hover:text-green-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Veg
            </button>
            <button
              onClick={() => setFoodTypeFilter('non-veg')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                foodTypeFilter === 'non-veg'
                  ? 'bg-red-600 text-white shadow-2xs'
                  : 'text-gray-600 hover:text-red-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Non-Veg
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Categories Bar */}
      <CategoryNav
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />

      {/* Food Items Grid */}
      <main className="max-w-4xl mx-auto px-4 pt-5">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-orange-600 mb-2" />
            <p className="text-sm font-semibold">Loading menu...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 my-8">
            <p className="text-gray-500 text-sm font-medium">
              No dishes found matching your criteria.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setFoodTypeFilter('all');
                setSelectedCategoryId('all');
              }}
              className="mt-3 px-4 py-2 rounded-xl text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {filteredItems.map((item) => (
              <FoodItemCard
                key={item.id}
                item={item}
                onSelect={(selected) => setSelectedItemForModal(selected)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-lg mx-auto animate-in slide-in-from-bottom duration-300">
          <Link
            href="/cart"
            className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-600 to-amber-600 text-white shadow-2xl hover:shadow-orange-500/25 active:scale-98 transition-all border border-orange-400/30"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-bold text-orange-200">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
                </div>
                <div className="text-lg font-black leading-tight">
                  ₹{subtotal}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 font-bold text-sm bg-white text-orange-700 px-4 py-2 rounded-xl shadow-xs">
              <span>View Cart</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      )}

      {/* Item Customization Modal */}
      <ItemDetailModal
        item={selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
      />
    </div>
  );
}

export default function CustomerMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        </div>
      }
    >
      <CustomerMenuContent />
    </Suspense>
  );
}
