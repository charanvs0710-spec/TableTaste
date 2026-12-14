'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem } from '../types';

interface CartContextType {
  isLoaded: boolean;
  tableNumber: number | null;
  setTableNumber: (table: number | null) => void;
  customerSessionId: string;
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
  recentOrderIds: string[];
  addOrderId: (id: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tableNumber, setTableNumberState] = useState<number | null>(null);
  const [customerSessionId, setCustomerSessionId] = useState<string>('');
  const [items, setItems] = useState<CartItem[]>([]);
  const [recentOrderIds, setRecentOrderIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize from localStorage on client mount
  useEffect(() => {
    try {
      // 1. Session ID
      let session = localStorage.getItem('tabletaste_session_id');
      if (!session) {
        session = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem('tabletaste_session_id', session);
      }
      setCustomerSessionId(session);

      // 2. Table number
      const storedTable = localStorage.getItem('tabletaste_table_num');
      if (storedTable) {
        const parsed = parseInt(storedTable, 10);
        if (!isNaN(parsed) && parsed > 0) {
          setTableNumberState(parsed);
        }
      }

      // 3. Cart items
      const storedCart = localStorage.getItem('tabletaste_cart_items');
      if (storedCart) {
        setItems(JSON.parse(storedCart));
      }

      // 4. Recent orders
      const storedOrders = localStorage.getItem('tabletaste_session_orders');
      if (storedOrders) {
        setRecentOrderIds(JSON.parse(storedOrders));
      }
    } catch (e) {
      console.error('Failed to load cart from localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save cart items to localStorage on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('tabletaste_cart_items', JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [items, isLoaded]);

  // Save recent order IDs to localStorage on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem('tabletaste_session_orders', JSON.stringify(recentOrderIds));
    } catch (e) {
      console.error('Failed to save orders to localStorage', e);
    }
  }, [recentOrderIds, isLoaded]);

  const setTableNumber = (num: number | null) => {
    setTableNumberState(num);
    if (num) {
      localStorage.setItem('tabletaste_table_num', num.toString());
    } else {
      localStorage.removeItem('tabletaste_table_num');
    }
  };

  const addToCart = (newItem: CartItem) => {
    setItems((prev) => {
      // Check if item with exact same configuration already exists
      const existingIdx = prev.findIndex((item) => item.id === newItem.id);
      if (existingIdx !== -1) {
        const updated = [...prev];
        const existing = updated[existingIdx];
        const newQty = existing.quantity + newItem.quantity;
        const unitPrice = existing.item_total / existing.quantity;
        updated[existingIdx] = {
          ...existing,
          quantity: newQty,
          item_total: unitPrice * newQty,
        };
        return updated;
      }
      return [...prev, newItem];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) => {
      return prev
        .map((item) => {
          if (item.id === id) {
            const unitPrice = item.item_total / item.quantity;
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              item_total: unitPrice * newQty,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const addOrderId = (orderId: string) => {
    setRecentOrderIds((prev) => {
      if (prev.includes(orderId)) return prev;
      return [orderId, ...prev];
    });
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.item_total, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + tax;

  return (
    <CartContext.Provider
      value={{
        isLoaded,
        tableNumber,
        setTableNumber,
        customerSessionId,
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount,
        subtotal,
        tax,
        total,
        recentOrderIds,
        addOrderId,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
