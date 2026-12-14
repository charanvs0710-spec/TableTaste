'use client';

import React from 'react';
import { Category } from '../../lib/types';

interface CategoryNavProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
}) => {
  return (
    <div className="sticky top-[61px] z-30 bg-stone-50/95 backdrop-blur-md border-b border-stone-200 py-2.5 px-4 shadow-xs">
      <div className="max-w-4xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            selectedCategoryId === 'all'
              ? 'bg-orange-600 text-white shadow-sm'
              : 'bg-white text-gray-700 hover:bg-stone-200/80 border border-stone-200'
          }`}
        >
          All Items
        </button>
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-stone-200/80 border border-stone-200'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
