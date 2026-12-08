import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import OrderPlaced from '../components/OrderPlaced';
import { Empty, Page } from '../components/ui';

/**
 * VNPay đưa khách quay lại trang này sau khi thanh toán (VNP_RETURN_URL = https://<web của bạn>/payment-result).
 * Các tham số trên URL CHỈ để hiển thị. Trạng thái thật luôn lấy từ cơ sở dữ liệu
 * (được cập nhật bởi Edge Function vnpay-ipn sau khi kiểm tra chữ ký).
 */
export default function PaymentResult() {
  const p = useLocalSearchParams<{ vnp_ResponseCode?: string; vnp_TxnRef?: string; vnp_Amount?: string }>();
  const code = (p.vnp_TxnRef ?? '').split('X')[0];
  if (!code) return <Page><Empty text="Không có thông tin giao dịch." /></Page>;

  const cancelled = p.vnp_ResponseCode === '24';
  return (
    <Page>
      <OrderPlaced
        code={code}
        total={Number(p.vnp_Amount ?? 0) / 100}
        method="card"
        title={cancelled ? 'BẠN ĐÃ HUỶ THANH TOÁN' : 'KẾT QUẢ THANH TOÁN'}
      />
    </Page>
  );
}
