import {
  Category,
  MenuItem,
  Order,
  OrderItem,
  OrderItemOption,
  OrderStatus,
  Restaurant,
  RestaurantTable,
} from '../types';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_MENU_ITEMS,
  SAMPLE_RESTAURANT,
  SAMPLE_TABLES,
} from './sample-data';
import { createServerSupabaseClient, isSupabaseServerConfigured } from '../supabase/server';

interface GlobalStore {
  restaurant: Restaurant;
  tables: RestaurantTable[];
  categories: Category[];
  menuItems: MenuItem[];
  orders: Order[];
  orderCounter: number;
}

const globalForStore = globalThis as unknown as {
  __tabletaste_store__?: GlobalStore;
};

if (!globalForStore.__tabletaste_store__) {
  globalForStore.__tabletaste_store__ = {
    restaurant: { ...SAMPLE_RESTAURANT },
    tables: JSON.parse(JSON.stringify(SAMPLE_TABLES)),
    categories: JSON.parse(JSON.stringify(SAMPLE_CATEGORIES)),
    menuItems: JSON.parse(JSON.stringify(SAMPLE_MENU_ITEMS)),
    orders: [],
    orderCounter: 1000,
  };
}

const store = globalForStore.__tabletaste_store__;

export const dataStore = {
  // Restaurant info
  getRestaurant(): Restaurant {
    return store.restaurant;
  },

  // Tables
  getTables(): RestaurantTable[] {
    return store.tables;
  },

  getTableByNumber(num: number): RestaurantTable | undefined {
    return store.tables.find((t) => t.table_number === num && t.is_active);
  },

  getTableById(id: string): RestaurantTable | undefined {
    return store.tables.find((t) => t.id === id);
  },

  // Categories
  getCategories(): Category[] {
    return [...store.categories].sort((a, b) => a.display_order - b.display_order);
  },

  createCategory(name: string): Category {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      restaurant_id: store.restaurant.id,
      name,
      display_order: store.categories.length + 1,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    store.categories.push(newCat);
    return newCat;
  },

  updateCategory(id: string, updates: Partial<Category>): Category | null {
    const cat = store.categories.find((c) => c.id === id);
    if (!cat) return null;
    Object.assign(cat, updates);
    return cat;
  },

  deleteCategory(id: string): boolean {
    const idx = store.categories.findIndex((c) => c.id === id);
    if (idx !== -1) {
      store.categories.splice(idx, 1);
      return true;
    }
    return false;
  },

  // Menu Items
  getMenuItems(categoryId?: string): MenuItem[] {
    let items = store.menuItems;
    if (categoryId && categoryId !== 'all') {
      items = items.filter((item) => item.category_id === categoryId);
    }
    return items;
  },

  getMenuItemById(id: string): MenuItem | undefined {
    return store.menuItems.find((item) => item.id === id);
  },

  createMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
    const newItem: MenuItem = {
      ...item,
      id: `item-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    store.menuItems.push(newItem);
    return newItem;
  },

  updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | null {
    const item = store.menuItems.find((i) => i.id === id);
    if (!item) return null;
    Object.assign(item, updates, { updated_at: new Date().toISOString() });
    return item;
  },

  toggleMenuItemAvailability(id: string, isAvailable: boolean): MenuItem | null {
    return this.updateMenuItem(id, { is_available: isAvailable });
  },

  deleteMenuItem(id: string): boolean {
    const idx = store.menuItems.findIndex((i) => i.id === id);
    if (idx !== -1) {
      store.menuItems.splice(idx, 1);
      return true;
    }
    return false;
  },

  // Orders
  async createOrder(payload: {
    table_number: number;
    customer_name?: string;
    customer_session_id: string;
    customer_note?: string;
    items: {
      menu_item_id: string;
      quantity: number;
      special_instruction?: string;
      selected_option_ids?: string[];
    }[];
  }): Promise<{ order: Order; error?: string }> {
    const table = this.getTableByNumber(payload.table_number);
    if (!table) {
      return { order: null as unknown as Order, error: `Table ${payload.table_number} does not exist or is inactive.` };
    }

    if (!payload.items || payload.items.length === 0) {
      return { order: null as unknown as Order, error: 'Cannot place an empty order.' };
    }

    let subtotal = 0;
    const validatedOrderItems: OrderItem[] = [];

    // Recalculate strictly on the server from the menu catalog to prevent tampering
    for (const rawItem of payload.items) {
      const menuItem = this.getMenuItemById(rawItem.menu_item_id);
      if (!menuItem) {
        return { order: null as unknown as Order, error: `Menu item was not found.` };
      }
      if (!menuItem.is_available) {
        return { order: null as unknown as Order, error: `"${menuItem.name}" is currently unavailable.` };
      }
      if (!rawItem.quantity || rawItem.quantity < 1) {
        return { order: null as unknown as Order, error: `Invalid quantity for "${menuItem.name}".` };
      }

      let itemUnitPrice = menuItem.price;
      const optionSnapshots: OrderItemOption[] = [];

      // Validate options if any
      if (rawItem.selected_option_ids && rawItem.selected_option_ids.length > 0) {
        for (const optId of rawItem.selected_option_ids) {
          let foundOption = null;
          if (menuItem.option_groups) {
            for (const grp of menuItem.option_groups) {
              const opt = grp.options.find((o) => o.id === optId);
              if (opt) {
                foundOption = opt;
                break;
              }
            }
          }

          if (foundOption) {
            itemUnitPrice += foundOption.additional_price;
            optionSnapshots.push({
              option_name_snapshot: foundOption.name,
              additional_price: foundOption.additional_price,
            });
          }
        }
      }

      const itemTotal = itemUnitPrice * rawItem.quantity;
      subtotal += itemTotal;

      validatedOrderItems.push({
        id: `oi-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        menu_item_id: menuItem.id,
        item_name_snapshot: menuItem.name,
        base_price: menuItem.price,
        quantity: rawItem.quantity,
        item_total: itemTotal,
        special_instruction: rawItem.special_instruction?.trim() || undefined,
        options: optionSnapshots,
      });
    }

    const taxAmount = Math.round(subtotal * 0.05 * 100) / 100; // 5% standard GST
    const totalAmount = subtotal + taxAmount;

    store.orderCounter += 1;
    const orderNumber = `SG-${store.orderCounter}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      restaurant_id: store.restaurant.id,
      table_id: table.id,
      table_number: table.table_number,
      order_number: orderNumber,
      customer_name: payload.customer_name?.trim() || undefined,
      customer_session_id: payload.customer_session_id,
      status: 'New',
      subtotal,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      customer_note: payload.customer_note?.trim() || undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: validatedOrderItems,
    };

    // Store in memory
    store.orders.unshift(newOrder);

    // If Supabase server is connected, attempt sync to Supabase database
    if (isSupabaseServerConfigured) {
      try {
        const supabase = createServerSupabaseClient();
        if (supabase) {
          const { data: dbOrder } = await supabase
            .from('orders')
            .insert({
              restaurant_id: newOrder.restaurant_id,
              table_id: newOrder.table_id,
              order_number: newOrder.order_number,
              customer_name: newOrder.customer_name,
              customer_session_id: newOrder.customer_session_id,
              status: newOrder.status,
              subtotal: newOrder.subtotal,
              tax_amount: newOrder.tax_amount,
              total_amount: newOrder.total_amount,
              customer_note: newOrder.customer_note,
            })
            .select()
            .single();

          if (dbOrder && validatedOrderItems.length > 0) {
            for (const item of validatedOrderItems) {
              const { data: dbItem } = await supabase
                .from('order_items')
                .insert({
                  order_id: dbOrder.id,
                  menu_item_id: item.menu_item_id,
                  item_name_snapshot: item.item_name_snapshot,
                  base_price: item.base_price,
                  quantity: item.quantity,
                  item_total: item.item_total,
                  special_instruction: item.special_instruction,
                })
                .select()
                .single();

              if (dbItem && item.options && item.options.length > 0) {
                await supabase.from('order_item_options').insert(
                  item.options.map((opt) => ({
                    order_item_id: dbItem.id,
                    option_name_snapshot: opt.option_name_snapshot,
                    additional_price: opt.additional_price,
                  }))
                );
              }
            }
          }
        }
      } catch (err) {
        console.warn('Note: Supabase sync skipped or failed, fallback in-memory store retained order:', err);
      }
    }

    return { order: newOrder };
  },

  getOrderById(id: string): Order | undefined {
    return store.orders.find((o) => o.id === id || o.order_number === id);
  },

  getOrders(filters?: {
    sessionId?: string;
    tableNumber?: number;
    status?: string;
  }): Order[] {
    let list = [...store.orders];

    if (filters?.sessionId) {
      list = list.filter((o) => o.customer_session_id === filters.sessionId);
    }
    if (filters?.tableNumber) {
      list = list.filter((o) => o.table_number === filters.tableNumber);
    }
    if (filters?.status && filters.status !== 'All') {
      list = list.filter((o) => o.status === filters.status);
    }

    return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  updateOrderStatus(orderId: string, status: OrderStatus): Order | null {
    const order = store.orders.find((o) => o.id === orderId || o.order_number === orderId);
    if (!order) return null;

    order.status = status;
    order.updated_at = new Date().toISOString();

    if (isSupabaseServerConfigured) {
      try {
        const supabase = createServerSupabaseClient();
        if (supabase) {
          supabase
            .from('orders')
            .update({ status, updated_at: order.updated_at })
            .eq('order_number', order.order_number)
            .then();
        }
      } catch (err) {
        console.warn('Supabase status update failed:', err);
      }
    }

    return order;
  },
};
