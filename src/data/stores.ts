import { Store } from '../types';

// Dữ liệu mẫu (địa chỉ giả) dùng khi chưa cấu hình Supabase. Thay bằng cửa hàng thật của bạn.
export const SEED_STORES: Store[] = [
  { id: 'store-1', name: 'Cửa hàng Cẩm Lệ', address: '123 Đường Ví dụ, Quận Cẩm Lệ, Đà Nẵng', phone: '0236.000.0001', hours: '9:00 am - 10:00 pm', store_type: 'Standard', province: 'Đà Nẵng', district: 'Quận Cẩm Lệ', lat: 16.0166, lng: 108.2035 },
  { id: 'store-2', name: 'Cửa hàng Hải Châu', address: '45 Đường Ví dụ, Quận Hải Châu, Đà Nẵng', phone: '0236.000.0002', hours: '9:00 am - 10:00 pm', store_type: 'Flagship', province: 'Đà Nẵng', district: 'Quận Hải Châu', lat: 16.0678, lng: 108.2208 },
  { id: 'store-3', name: 'Cửa hàng Quận 1', address: '456 Đường Ví dụ, Quận 1, TP. Hồ Chí Minh', phone: '028.0000.0003', hours: '9:00 am - 10:00 pm', store_type: 'Flagship', province: 'TP. Hồ Chí Minh', district: 'Quận 1', lat: 10.7769, lng: 106.7009 },
  { id: 'store-4', name: 'Cửa hàng Bình Thạnh', address: '78 Đường Ví dụ, Quận Bình Thạnh, TP. Hồ Chí Minh', phone: '028.0000.0004', hours: '9:00 am - 10:00 pm', store_type: 'Standard', province: 'TP. Hồ Chí Minh', district: 'Quận Bình Thạnh', lat: 10.8105, lng: 106.7091 },
  { id: 'store-5', name: 'Cửa hàng Hoàn Kiếm', address: '12 Đường Ví dụ, Quận Hoàn Kiếm, Hà Nội', phone: '024.0000.0005', hours: '9:00 am - 9:30 pm', store_type: 'Standard', province: 'Hà Nội', district: 'Quận Hoàn Kiếm', lat: 21.0285, lng: 105.8542 },
];
