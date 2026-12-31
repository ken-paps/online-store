export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  products_count?: number;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  slug: string;
  description: string;
  price_kes: number;
  images: string[];
  sizes: string[];
  colors: string[];
  stock_qty: number;
  is_featured: boolean;
  created_at?: string;
}

export interface CartItem {
  id: number;
  product_id: number;
  product: Product;
  size: string;
  color: string;
  quantity: number;
  line_total_kes: number;
}

export interface CartSummary {
  items_count: number;
  subtotal_kes: number;
  delivery_fee_kes: number;
  total_kes: number;
}

export interface CartResponse {
  data: CartItem[];
  summary: CartSummary;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product: Product;
  size: string;
  color: string;
  quantity: number;
  unit_price_kes: number;
  line_total_kes: number;
}

export interface Order {
  id: number;
  order_number: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered';
  subtotal_kes: number;
  delivery_fee_kes: number;
  total_kes: number;
  delivery_address: string;
  mpesa_phone: string;
  payment_ref: string | null;
  items: OrderItem[];
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    total: number;
  };
}
