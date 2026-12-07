/**
 * CẤU HÌNH MENU THẢ XUỐNG (mega menu) — chỉnh sửa menu ở file này, không cần đụng vào code giao diện.
 *
 * Cấu trúc:  MENU (các mục trên thanh) → columns (cột) → sections (nhóm) → links (đường dẫn)
 *
 * Các hàm tạo đường dẫn:
 *   cat(danh mục, giới tính?)   → lọc theo danh mục     (khớp chính xác tên trong CATEGORIES)
 *   find(từ khoá, giới tính?)   → tìm theo TÊN sản phẩm (gõ tên dòng sản phẩm/kiểu dáng là được)
 *   list({ gender, status })    → lọc theo giới tính / trạng thái (sale, pre_order, in_stock)
 */
import { CATEGORIES } from '../lib/theme';

export type MenuLink = { label: string; href: string; bold?: boolean };
export type MenuSection = { title?: string; titleHref?: string; links: MenuLink[] };
export type MenuColumn = {
  title: string;
  flex?: number; // độ rộng tương đối của cột (mặc định 1)
  divider?: boolean; // vẽ đường kẻ đứt bên phải cột
  sections: MenuSection[];
};
export type MenuItem = { key: string; label: string; href: string; columns?: MenuColumn[] };

// ---------- Hàm hỗ trợ ----------
const list = (p: { gender?: string; category?: string; status?: string; q?: string } = {}) => {
  const qs = Object.entries(p)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');
  return `/products${qs ? `?${qs}` : ''}`;
};
const cat = (category: string, gender?: string) => list({ gender, category });
const find = (q: string, gender?: string) => list({ gender, q });
const L = (label: string, href: string, bold = false): MenuLink => ({ label, href, bold });

const SHOES = 'Footwear | Lên chân';
const TOPS = 'Top | Nửa trên';
const ACC = 'Accessories | Phụ kiện';

// ---------- Menu Nam / Nữ dùng chung một khung ----------
function genderMenu(key: string, label: string, gender: 'nam' | 'nu'): MenuItem {
  return {
    key,
    label,
    href: list({ gender }),
    columns: [
      {
        title: 'Nổi bật',
        divider: true,
        sections: [
          { links: [L('Best Seller', list({ gender })), L('New Arrival', list({ gender })), L('Sale off', list({ gender, status: 'sale' }))] },
          {
            title: 'Bộ sản phẩm',
            links: ['Recycled Material', 'Day Slide', 'Denim', 'Track 6 OG', 'Pattas Polka Dots', 'S Zero'].map((n) => L(n, find(n, gender))),
          },
          { links: [L('Collaboration', find('Collaboration', gender), true)] },
        ],
      },
      {
        title: 'Giày',
        sections: [
          { title: 'Dòng sản phẩm', links: ['Basas', 'Vintas', 'Urbas', 'Pattas', 'Creas', 'Metroline', 'Track 6'].map((n) => L(n, find(n, gender))) },
          { title: 'Style', links: ['High Top', 'Low Top', 'Slip-on'].map((n) => L(n, find(n, gender))) },
          { links: [L('Tất cả giày', cat(SHOES, gender), true)] },
        ],
      },
      {
        title: 'Thời trang & phụ kiện',
        sections: [
          { title: 'Nửa trên', titleHref: cat(TOPS, gender), links: ['Basic Tee', 'Graphic tee', 'Sweatshirt', 'Hoodie'].map((n) => L(n, find(n, gender))) },
          { title: 'Phụ kiện', titleHref: cat(ACC, gender), links: ['Nón', 'Dây giày', 'Vớ', 'Túi Tote'].map((n) => L(n, find(n, gender))) },
          { links: [L('Xem tất cả', list({ gender }), true)] },
        ],
      },
    ],
  };
}

// ---------- MENU CHÍNH (thứ tự = thứ tự trên thanh header) ----------
export const MENU: MenuItem[] = [
  {
    key: 'products',
    label: 'Sản phẩm',
    href: list(),
    columns: [
      {
        title: 'Nổi bật',
        divider: true,
        sections: [{ links: [L('Hàng mới về', list()), L('Pre-order', list({ status: 'pre_order' })), L('Sale off', list({ status: 'sale' }))] }],
      },
      {
        title: 'Thể thao',
        sections: [
          {
            links: CATEGORIES.filter((c) => c.startsWith('Balls') || c.startsWith('Football')).map((c) => L(c, cat(c))),
          },
        ],
      },
      {
        title: 'Đời sống',
        sections: [
          {
            links: CATEGORIES.filter((c) => !c.startsWith('Balls') && !c.startsWith('Football')).map((c) => L(c, cat(c))),
          },
          { links: [L('Xem tất cả', list(), true)] },
        ],
      },
    ],
  },
  genderMenu('men', 'Nam', 'nam'),
  genderMenu('women', 'Nữ', 'nu'),
  { key: 'sale', label: 'Sale off', href: list({ status: 'sale' }) }, // không có columns → không thả menu
];
