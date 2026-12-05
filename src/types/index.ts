export type Gender = 'all' | 'nam' | 'nu';
export type Status = 'in_stock' | 'pre_order' | 'sale';
export type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'done' | 'cancelled';

export type Color = { name: string; hex: string };

export type Product = {
  id: string;
  code: string;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  category: string;
  gender: Gender;
  status: Status;
  colors: Color[];
  sizes: string[];
  images: string[];
  ship_date: string | null;
  is_active: boolean;
  created_at?: string;
};

export type ProductInput = Omit<Product, 'id' | 'created_at'>;

export type CartItem = {
  key: string; // productId|size|color
  productId: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  qty: number;
  status: Status;
};

export type OrderItem = {
  name: string;
  size: string | null;
  color: string | null;
  qty: number;
  unit_price: number;
};

export type Order = {
  id?: string;
  code: string;
  status: OrderStatus;
  created_at: string;
  customer_name: string;
  phone?: string;
  address: string;
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  items: OrderItem[];
};
