import type { CurrencyCode, DesignFinish, SizeCode } from '../data/catalog';

export interface CartItem {
  key: string; // `${productId}__${colorwayId}__${finish}__${size}`
  productId: string;
  colorwayId: string;
  finish: DesignFinish;
  size: SizeCode;
  quantity: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export interface OrderRecordItem {
  productId: string;
  sku: string;
  name: string;
  colorwayName: string;
  finish: DesignFinish;
  size: SizeCode;
  quantity: number;
  unitPriceNgn: number;
}

export interface OrderRecord {
  id: string;
  reference: string;
  createdAt: string;
  channel: 'paystack-live' | 'paystack-preview' | 'whatsapp';
  status: 'Confirmed' | 'Awaiting WhatsApp confirmation' | 'Preparing shipment';
  currency: CurrencyCode;
  subtotalNgn: number;
  discountNgn: number;
  deliveryFeeNgn: number;
  totalNgn: number;
  appliedPromo: string | null;
  deliveryName: string;
  deliveryEta: string;
  customer: CustomerDetails;
  items: OrderRecordItem[];
}

export interface ToastMessage {
  id: string;
  message: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
}
