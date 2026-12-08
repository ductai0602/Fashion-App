import { PaymentMethod, PaymentStatus } from '../types';
import { isSupabaseConfigured } from './supabase';

// ============ CẤU HÌNH THANH TOÁN — SỬA Ở ĐÂY ============
export const ENABLE_BANK_QR = true; // bật/tắt chuyển khoản QR
export const ENABLE_CARD = false; // bật/tắt thanh toán thẻ (cần cấu hình VNPay + Supabase)

// Tài khoản nhận tiền cho mã QR
export const BANK = {
  bankId: 'MB', // mã/tên ngân hàng theo VietQR: MB, VCB, TCB, ACB, BIDV, VPB, 970422...
  accountNo: '0000000000',
  accountName: 'Fashion Store',
  bankName: 'MB Bank', // tên hiển thị
  template: 'compact2', // kiểu ảnh QR: compact, compact2, qr_only, print
};

export const PAYMENT_METHODS: { key: PaymentMethod; title: string; desc: string; icon: string; enabled: boolean }[] = [
  { key: 'cod', title: 'Thanh toán khi nhận hàng (COD)', desc: 'Trả tiền mặt cho nhân viên giao hàng.', icon: 'cash-outline', enabled: true },
  { key: 'bank_qr', title: 'Chuyển khoản qua mã QR', desc: 'Quét mã bằng app ngân hàng, số tiền và nội dung điền sẵn.', icon: 'qr-code-outline', enabled: ENABLE_BANK_QR },
  { key: 'card', title: 'Thẻ ATM / Visa / Mastercard', desc: 'Thanh toán an toàn qua cổng VNPay.', icon: 'card-outline', enabled: ENABLE_CARD && isSupabaseConfigured },
];

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: 'Thanh toán khi nhận hàng',
  bank_qr: 'Chuyển khoản QR',
  card: 'Thẻ (VNPay)',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Chưa thanh toán',
  pending: 'Đang chờ thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thanh toán thất bại',
  refunded: 'Đã hoàn tiền',
};

/** Ảnh mã QR VietQR (dịch vụ img.vietqr.io) đã điền sẵn số tiền và nội dung chuyển khoản. */
export function vietQrUrl(amount: number, content: string): string {
  const q = [
    `amount=${amount}`,
    `addInfo=${encodeURIComponent(content)}`,
    `accountName=${encodeURIComponent(BANK.accountName)}`,
  ].join('&');
  return `https://img.vietqr.io/image/${BANK.bankId}-${BANK.accountNo}-${BANK.template}.png?${q}`;
}
