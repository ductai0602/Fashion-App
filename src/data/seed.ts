import { Product } from '../types';

const base = { description: '', sale_price: null, ship_date: null, is_active: true, images: [] as string[] };

// Dữ liệu mẫu dùng khi chưa cấu hình Supabase (chế độ demo)
export const SEED_PRODUCTS: Product[] = [
  { ...base, id: 'seed-1', code: 'FOCB003', name: 'AF Competition PAL Classic Hi-vis - Bright Marigold / Silver',
    description: 'Phiên bản phối màu Hi-vis nổi bật. Bóng ép nhiệt (Thermo Bonded), cấu trúc 32 mảnh truyền thống, đạt tiêu chuẩn Fifa Quality.',
    price: 990000, category: 'Balls', gender: 'all', status: 'pre_order',
    colors: [{ name: 'Marigold', hex: '#FF9B21' }, { name: 'Silver', hex: '#F0F0F0' }], sizes: ['3', '4', '5'], ship_date: '2026-12-12' },
  { ...base, id: 'seed-2', code: 'FAPB001', name: 'AF Pro Football Bib - Back Logomark - Cyber Yellow', description: 'Áo bib tập luyện thoáng khí.',
    price: 120000, category: 'Football Accessories & Equipments', gender: 'all', status: 'in_stock',
    colors: [{ name: 'Cyber Yellow', hex: '#F6E71D' }], sizes: ['S', 'M', 'L'] },
  { ...base, id: 'seed-3', code: 'FAPB002', name: 'AF Pro Football Bib - Back Logomark - Caviar Black', description: 'Áo bib tập luyện thoáng khí.',
    price: 120000, category: 'Football Accessories & Equipments', gender: 'all', status: 'in_stock',
    colors: [{ name: 'Caviar Black', hex: '#111111' }], sizes: ['S', 'M', 'L'] },
  { ...base, id: 'seed-4', code: 'FJER001', name: 'Vietnam Retro Football Jersey', description: 'Áo thi đấu phong cách retro.',
    price: 550000, sale_price: 450000, category: 'Football Apparel', gender: 'nam', status: 'sale',
    colors: [{ name: 'Red', hex: '#D6232A' }], sizes: ['S', 'M', 'L', 'XL'] },
  { ...base, id: 'seed-5', code: 'FSHO001', name: 'Football Shorts - Red', description: 'Quần thi đấu nhẹ, co giãn.',
    price: 290000, category: 'Football Apparel', gender: 'nam', status: 'in_stock',
    colors: [{ name: 'Red', hex: '#D6232A' }], sizes: ['S', 'M', 'L', 'XL'] },
  { ...base, id: 'seed-6', code: 'SHO001', name: 'Urbas Low Top - Off White', description: 'Giày sneaker lên chân êm ái, đế cao su.',
    price: 890000, category: 'Footwear | Lên chân', gender: 'nam', status: 'in_stock',
    colors: [{ name: 'Off White', hex: '#EFE9DD' }], sizes: ['38', '39', '40', '41', '42', '43'] },
  { ...base, id: 'seed-7', code: 'SHO002', name: 'Pattas Mid Top - Black', description: 'Giày sneaker cổ trung năng động.',
    price: 1050000, sale_price: 790000, category: 'Footwear | Lên chân', gender: 'nu', status: 'sale',
    colors: [{ name: 'Black', hex: '#1A1A1A' }], sizes: ['36', '37', '38', '39', '40'] },
  { ...base, id: 'seed-8', code: 'TEE001', name: 'Basic Tee - Warm Sand', description: 'Áo thun cotton basic, form rộng.',
    price: 320000, category: 'Top | Nửa trên', gender: 'all', status: 'in_stock',
    colors: [{ name: 'Sand', hex: '#E8DCC5' }], sizes: ['S', 'M', 'L', 'XL'] },
  { ...base, id: 'seed-9', code: 'SKT001', name: 'Skate Deck - Graphic', description: 'Ván trượt mặt in đồ họa.',
    price: 1290000, category: 'Skateboard', gender: 'all', status: 'in_stock', colors: [], sizes: [] },
  { ...base, id: 'seed-10', code: 'ACC001', name: 'Everyday Crew Socks (3 pack)', description: 'Vớ cotton cổ trung, set 3 đôi.',
    price: 150000, category: 'Accessories | Phụ kiện', gender: 'all', status: 'in_stock', colors: [], sizes: ['M', 'L'] },
];
