/**
 * CẤU HÌNH SLIDER Ở TRANG CHỦ — sửa ảnh, chữ, thời gian ở file này.
 */
export const HERO_INTERVAL_MS = 5000; // thời gian mỗi ảnh được hiển thị (5000 = 5 giây)
export const HERO_FADE_MS = 700; // thời gian hiệu ứng chuyển ảnh (mờ dần)

export type HeroSlide = {
  image?: number | string;
  bg: string; // màu nền, hiện khi chưa có ảnh hoặc ảnh đang tải
  textColor: '#000000' | '#ffffff'; // màu chữ: chữ đen cho ảnh sáng, chữ trắng cho ảnh tối
  overlay?: number; // lớp phủ đen 0 → 1 giúp chữ trắng dễ đọc trên ảnh (ví dụ 0.35)
  kicker?: string; // dòng nhỏ phía trên
  title: string; // tiêu đề lớn
  subtitle?: string; // mô tả
  cta?: { label: string; href: string }; // nút bấm
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: require('../../assets/hero/slide-1.jpg'),
    bg: '#d9ccb5',
    textColor: '#000000',
    kicker: 'DISCOVER',
    title: 'YOU',
    subtitle: 'Bộ sưu tập mới — sneaker, thể thao và phụ kiện cho mọi hành trình.',
    cta: { label: 'Khám phá ngay', href: '/products' },
  },
  {
    image: require('../../assets/hero/slide-2.jpg'),
    bg: '#c9d8d0',
    textColor: '#000000',
    kicker: 'MỚI VỀ',
    title: 'NEW ARRIVAL',
    subtitle: 'Những thiết kế mới nhất vừa lên kệ.',
    cta: { label: 'Xem hàng mới', href: '/products' },
  },
  {
    image: require('../../assets/hero/slide-3.jpg'),
    bg: '#e6c9b8',
    textColor: '#000000',
    kicker: 'ƯU ĐÃI',
    title: 'SALE OFF',
    subtitle: 'Giảm giá nhiều mẫu giày và trang phục.',
    cta: { label: 'Mua ngay', href: '/products?status=sale' },
  },
];
