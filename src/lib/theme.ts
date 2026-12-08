export const BRAND_NAME = 'Fashion'; // đổi thành tên thương hiệu của bạn
export const FREE_SHIP_FROM = 900000;
export const SHIPPING_FEE = 30000;

export const C = {
  orange: '#F15E2C',
  dark: '#2b2b2b',
  black: '#000000',
  text: '#111111',
  muted: '#777777',
  border: '#d9d9d9',
  tile: '#e8e8e8',
  panel: '#f0f0f0',
  promo: '#f1f1f1',
  white: '#ffffff',
  green: '#35a06b',
  yellow: '#e8d94a',
  red: '#d6232a',
};

export const MAX_W = 1240;

export const CATEGORIES = [
  'Accessories | Phụ kiện',
  'Balls',
  'Football Accessories & Equipments',
  'Football Apparel',
  'Footwear | Lên chân',
  'Skateboard',
  'Top | Nửa trên',
];

export const STATUS_LABEL = {
  in_stock: 'Còn hàng',
  pre_order: 'Pre-order',
  sale: 'Sale',
} as const;

export const ORDER_STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  done: 'Hoàn tất',
  cancelled: 'Đã huỷ',
} as const;

// ---- Header & mega menu ----
export const HEADER_H = 112; // chiều cao header trên màn hình rộng
export const MENU_BG = '#4a4a4a'; // nền ô menu
export const MENU_CLOSE_DELAY = 150; 
export const MENU_OPEN_DELAY = 350;
export const MENU_SWITCH_DELAY = 200;

// ---- Danh sách sản phẩm ----
export const PAGE_SIZE = 20; // mỗi lần tải 20 sản phẩm; cuộn gần hết thì tải thêm 20 sản phẩm nữa
export const END_THRESHOLD = 600; // còn cách cuối trang bao nhiêu px thì bắt đầu tải thêm
export const BACK_TO_TOP_AFTER = 400; // cuộn xuống quá bao nhiêu px thì hiện nút lên đầu trang
