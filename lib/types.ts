export type FoodType = 'veg' | 'non-veg' | 'egg';

export type OrderStatus =
  | 'New'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Completed'
  | 'Cancelled';

export interface Restaurant {
  id: string;
  name: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  created_at?: string;
}

export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  table_number: number;
  qr_token: string;
  is_active: boolean;
  created_at?: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Option {
  id: string;
  option_group_id: string;
  name: string;
  additional_price: number;
  is_available: boolean;
  display_order: number;
}

export interface OptionGroup {
  id: string;
  menu_item_id: string;
  name: string;
  is_required: boolean;
  allow_multiple: boolean;
  display_order: number;
  options: Option[];
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  food_type: FoodType;
  is_available: boolean;
  preparation_time?: number;
  created_at?: string;
  updated_at?: string;
  option_groups?: OptionGroup[];
}

export interface SelectedOptionSnapshot {
  option_id: string;
  option_name: string;
  additional_price: number;
  group_name: string;
}

export interface CartItem {
  id: string; // client-generated unique id for this customization
  menu_item_id: string;
  name: string;
  base_price: number;
  quantity: number;
  food_type: FoodType;
  image_url?: string;
  selected_options: SelectedOptionSnapshot[];
  special_instruction?: string;
  item_total: number;
}

export interface OrderItemOption {
  id?: string;
  order_item_id?: string;
  option_name_snapshot: string;
  additional_price: number;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  menu_item_id: string;
  item_name_snapshot: string;
  base_price: number;
  quantity: number;
  item_total: number;
  special_instruction?: string;
  options?: OrderItemOption[];
}

export interface Order {
  id: string;
  restaurant_id: string;
  table_id: string;
  table_number?: number;
  order_number: string;
  customer_name?: string;
  customer_session_id: string;
  status: OrderStatus;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  customer_note?: string;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
}
