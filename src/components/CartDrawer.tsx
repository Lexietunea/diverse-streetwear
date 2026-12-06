import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculateAuthoritativeQuote,
  DELIVERY_OPTIONS,
  FINISH_LABELS,
  formatMoney,
  FREE_DELIVERY_THRESHOLD_NGN,
  getUnitPriceNgn,
  PROMO_CODES,
  type CurrencyCode,
  type DesignFinish,
  type Product,
  type SizeCode,
} from '../data/catalog';
import type { CartItem, CustomerDetails, OrderRecord } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface PaystackPopInstance {
  newTransaction: (opts: {
    key: string;
    email: string;
    amount: number;
    currency: string;
    ref: string;
    metadata?: Record<string, unknown>;
    onSuccess: (trx: { reference: string }) => void;
    onCancel: () => void;
  }) => void;
}

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopInstance;
  }
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  savedDetails: CustomerDetails;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onChangeSize: (key: string, nextSize: SizeCode) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onSaveCustomerDetails: (details: CustomerDetails) => void;
  onOrderCreated: (order: OrderRecord) => void;
  onOpenProduct: (product: Product, colorwayId?: string, finish?: DesignFinish) => void;
}

function loadPaystackScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.PaystackPop) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://js.paystack.co/v2/inline.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.PaystackPop)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v2/inline.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.PaystackPop));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

function buildWhatsAppMessage(order: OrderRecord): string {
  const lines = order.items.map(
    (it) =>
      `• ${it.quantity}× ${it.name} (${FINISH_LABELS[it.finish ?? 'logo']}, ${it.colorwayName}, Size ${it.size}) — ${formatMoney(
        it.unitPriceNgn * it.quantity,
        'NGN'
      )}`
  );
  return [
    `Hello DIVERSE Studio, I'd like to confirm order ${order.id}:`,
    '',
    ...lines,
    '',
    `Subtotal: ${formatMoney(order.subtotalNgn, 'NGN')}`,
    order.discountNgn > 0
      ? `Discount (${order.appliedPromo}): -${formatMoney(order.discountNgn, 'NGN')}`
      : null,
    `Delivery (${order.deliveryName}): ${
      order.deliveryFeeNgn === 0 ? 'Free' : formatMoney(order.deliveryFeeNgn, 'NGN')
    }`,
    `Total: ${formatMoney(order.totalNgn, 'NGN')}`,
    '',
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Email: ${order.customer.email}`,
    `Address: ${order.customer.address}`,
    order.customer.note ? `Note: ${order.customer.note}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function CartDrawer({
  open,
  items,
  products,
  currency,
  savedDetails,
  onClose,
  onUpdateQty,
  onChangeSize,
  onRemoveItem,
  onClearBag,
  onSaveCustomerDetails,
  onOrderCreated,
  onOpenProduct,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'receipt'>('bag');
  const [deliveryId, setDeliveryId] = useState<string>(DELIVERY_OPTIONS[0].id);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoInput, setAppliedPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [form, setForm] = useState<CustomerDetails>(savedDetails);
  const [rememberDetails, setRememberDetails] = useState(true);
  const [formError, setFormError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState<'ref' | 'wa' | null>(null);

  useEffect(() => {
    setForm(savedDetails);
  }, [savedDetails]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (items.length === 0 && step === 'checkout') {
      setStep('bag');
    }
  }, [items.length, step]);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        const colorway =
          product.colorways.find((c) => c.id === item.colorwayId) ?? product.colorways[0];
        const maxStock = product.stock[item.size] ?? 0;
        return { item, product, colorway, maxStock };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [items, products]);

  const quote = useMemo(
    () =>
      calculateAuthoritativeQuote(
        items.map((it) => ({
          productId: it.productId,
          size: it.size,
          colorwayId: it.colorwayId,
          finish: it.finish,
          quantity: it.quantity,
        })),
        deliveryId,
        appliedPromoInput
      ),
    [items, deliveryId, appliedPromoInput]
  );

  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD_NGN - quote.subtotalNgn);
  const freeProgress = Math.min(100, (quote.subtotalNgn / FREE_DELIVERY_THRESHOLD_NGN) * 100);

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setAppliedPromoInput('');
      setPromoError('');
      return;
    }
    const found = PROMO_CODES.find((c) => c.code === cleaned);
    if (!found) {
      setPromoError('Invalid code. Try FIRST10 or DROP01.');
      return;
    }
    setPromoError('');
    setAppliedPromoInput(cleaned);
  };

  const validateCustomer = (): boolean => {
    if (form.name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return false;
    }
    if (form.phone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid phone number for courier delivery.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setFormError('Please enter a valid email address for your receipt.');
      return false;
    }
    if (selectedDelivery.id !== 'studio-pickup' && form.address.trim().length < 8) {
      setFormError('Please enter your complete street, city, and state.');
      return false;
    }
    setFormError('');
    return true;
  };

  const makeOrderSnapshot = (
    reference: string,
    channel: OrderRecord['channel'],
    status: OrderRecord['status'],
    serverQuote = quote
  ): OrderRecord => {
    const cleanAddress =
      selectedDelivery.id === 'studio-pickup' && !form.address.trim()
        ? 'Studio Pickup — Akin Adesola, Victoria Island, Lagos'
        : form.address.trim();

    return {
      id: `DIV-${reference.slice(-6).toUpperCase()}`,
      reference,
      createdAt: new Date().toISOString(),
      channel,
      status,
      currency,
      subtotalNgn: serverQuote.subtotalNgn,
      discountNgn: serverQuote.discountNgn,
      deliveryFeeNgn: serverQuote.deliveryFeeNgn,
      totalNgn: serverQuote.totalNgn,
      appliedPromo: serverQuote.appliedPromo,
      deliveryName: selectedDelivery.name,
      deliveryEta: selectedDelivery.eta,
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: cleanAddress,
        note: form.note.trim(),
      },
      items: enrichedItems.map(({ item, product, colorway }) => {
        const resolvedFinish = item.finish ?? product.defaultFinish;
        return {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          colorwayName: colorway.name,
          finish: resolvedFinish,
          size: item.size,
          quantity: item.quantity,
          unitPriceNgn: getUnitPriceNgn(product, resolvedFinish),
        };
      }),
    };
  };

  const completeOrder = (order: OrderRecord) => {
    if (rememberDetails) {
      onSaveCustomerDetails({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        note: '',
      });
    }
    onOrderCreated(order);
    setConfirmedOrder(order);
    onClearBag();
    setAppliedPromoInput('');
    setPromoInput('');
    setStep('receipt');
    setProcessing(false);
  };

  const handlePaystackCheckout = async () => {
    if (!validateCustomer() || enrichedItems.length === 0) return;
    setProcessing(true);
    setFormError('');

    const payloadLines = items.map((it) => ({
      productId: it.productId,
      size: it.size,
      colorwayId: it.colorwayId,
      finish: it.finish,
      quantity: it.quantity,
    }));

    const reference = `DIV_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    // Request authoritative server quote
    let authoritativeQuote = quote;
    try {
      const qRes = await fetch('/api/orders/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: payloadLines,
          deliveryId,
          promoCode: appliedPromoInput,
        }),
      });
      if (qRes.ok) {
        const data = (await qRes.json()) as { quote?: typeof quote };
        if (data.quote) authoritativeQuote = data.quote;
      }
    } catch {
      // keep identical local catalog quote if backend unreachable in static mode
    }

    const publicKey = (import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string | undefined)?.trim();

    if (publicKey) {
      const loaded = await loadPaystackScript();
      if (loaded && window.PaystackPop) {
        try {
          const popup = new window.PaystackPop();
          popup.newTransaction({
            key: publicKey,
            email: form.email.trim(),
            amount: authoritativeQuote.totalNgn * 100,
            currency: 'NGN',
            ref: reference,
            metadata: {
              customer_name: form.name.trim(),
              phone: form.phone.trim(),
              delivery: selectedDelivery.name,
            },
            onSuccess: async (trx) => {
              try {
                const vRes = await fetch('/api/paystack/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    reference: trx.reference,
                    items: payloadLines,
                    deliveryId,
                    promoCode: appliedPromoInput,
                  }),
                });
                const vData = (await vRes.json()) as {
                  verified?: boolean;
                  mode?: string;
                  error?: string;
                };
                if (!vRes.ok || !vData.verified) {
                  setFormError(
                    vData.error ||
                      'Payment verification failed. Contact studio support with your reference.'
                  );
                  setProcessing(false);
                  return;
                }
                const order = makeOrderSnapshot(
                  trx.reference,
                  vData.mode === 'live' ? 'paystack-live' : 'paystack-preview',
                  'Preparing shipment',
                  authoritativeQuote
                );
                completeOrder(order);
              } catch {
                setFormError('Could not confirm payment with the server. Please retry.');
                setProcessing(false);
              }
            },
            onCancel: () => {
              setProcessing(false);
              setFormError('Payment window closed before completion.');
            },
          });
          return;
        } catch {
          setFormError('Unable to launch Paystack popup. Try WhatsApp checkout below.');
          setProcessing(false);
          return;
        }
      }
    }

    // Verified preview order flow when VITE_PAYSTACK_PUBLIC_KEY is not configured yet
    try {
      const vRes = await fetch('/api/paystack/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          items: payloadLines,
          deliveryId,
          promoCode: appliedPromoInput,
        }),
      });
      if (vRes.ok) {
        const vData = (await vRes.json()) as { quote?: typeof quote };
        if (vData.quote) authoritativeQuote = vData.quote;
      }
    } catch {
      // Static fallback
    }

    const previewOrder = makeOrderSnapshot(
      reference,
      'paystack-preview',
      'Confirmed',
      authoritativeQuote
    );
    completeOrder(previewOrder);
  };

  const handleWhatsAppCheckout = () => {
    if (!validateCustomer() || enrichedItems.length === 0) return;
    const reference = `WA_${Date.now()}_${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const order = makeOrderSnapshot(
      reference,
      'whatsapp',
      'Awaiting WhatsApp confirmation',
      quote
    );
    completeOrder(order);
  };

  const handleCopy = async (text: string, type: 'ref' | 'wa') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(type);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard denial inside restricted iframes
    }
  };

  const handleCloseDrawer = () => {
    if (step === 'receipt') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  if (!open) return null;

  const waDigits = (
    (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '2348000000000'
  ).replace(/\D/g, '');
  const waHref = confirmedOrder
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(buildWhatsAppMessage(confirmedOrder))}`
    : '#';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={handleCloseDrawer}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] h-full bg-[#F7F7F5] dark:bg-[#0E0E10] text-[#0B0B0C] dark:text-[#F4F4F1] border-l border-[#DCDCD7] dark:border-[#242429] flex flex-col shadow-2xl"
      >
        {/* Drawer Header */}
        <header className="px-6 h-16 border-b border-[#E0E0DC] dark:border-[#222226] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="w-8 h-8 -ml-2 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#A1A1A6] dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold tracking-[-0.02em]">
              {step === 'bag'
                ? `Your bag (${items.reduce((s, i) => s + i.quantity, 0)})`
                : step === 'checkout'
                ? 'Delivery & checkout'
                : 'Order receipt'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag"
            className="w-9 h-9 -mr-1 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#A1A1A6] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* STEP 3: Order Confirmed Receipt */}
        {step === 'receipt' && confirmedOrder ? (
          <div className="flex-1 overflow-y-auto drawer-scroll p-6 space-y-6">
            <div className="p-5 bg-[#EFEFED] dark:bg-[#161619] border border-[#DCDCD7] dark:border-[#26262B]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                  <Check className="w-4 h-4" />
                  {confirmedOrder.status}
                </span>
                <span className="font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                  {confirmedOrder.channel === 'paystack-live'
                    ? 'Paystack verified'
                    : confirmedOrder.channel === 'whatsapp'
                    ? 'WhatsApp order'
                    : 'Preview checkout'}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">
                  Order {confirmedOrder.id}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy(confirmedOrder.id, 'ref')}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-[#5A5A5E] dark:text-[#A1A1A6] hover:text-[#0B0B0C] dark:hover:text-white cursor-pointer"
                >
                  {copiedId === 'ref' ? (
                    <>
                      <Check className="w-3 h-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-[13px] text-[#525257] dark:text-[#A1A1A6]">
                Saved to your Orders drawer. Estimated arrival:{' '}
                <strong className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                  {confirmedOrder.deliveryEta}
                </strong>
                .
              </p>

              {confirmedOrder.channel === 'paystack-preview' && (
                <p className="mt-3 pt-3 border-t border-[#DCDCD7] dark:border-[#26262B] text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                  Demo mode active — add <span className="font-mono">VITE_PAYSTACK_PUBLIC_KEY</span>{' '}
                  and <span className="font-mono">PAYSTACK_SECRET_KEY</span> to take live NGN
                  payments.
                </p>
              )}
            </div>

            {confirmedOrder.channel === 'whatsapp' && (
              <div className="space-y-2.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 px-5 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send order message on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(buildWhatsAppMessage(confirmedOrder), 'wa')}
                  className="w-full h-10 px-4 border border-[#D4D4CE] dark:border-[#2C2C32] text-[12px] font-medium inline-flex items-center justify-center gap-2 hover:border-[#0B0B0C] dark:hover:border-[#F4F4F1] cursor-pointer"
                >
                  {copiedId === 'wa' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Order summary copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy formatted WhatsApp summary</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Itemized summary */}
            <div>
              <p className="text-[12px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0] mb-3">
                Items ({confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)})
              </p>
              <div className="divide-y divide-[#E6E6E2] dark:divide-[#1F1F23] border-y border-[#E6E6E2] dark:border-[#1F1F23]">
                {confirmedOrder.items.map((it) => (
                  <div key={`${it.productId}-${it.size}-${it.colorwayName}-${it.finish ?? 'logo'}`} className="py-3 flex justify-between gap-3 text-[13px]">
                    <div>
                      <p className="font-medium">{it.name}</p>
                      <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                        {FINISH_LABELS[it.finish ?? 'logo']} · {it.colorwayName} · Size {it.size} · Qty {it.quantity}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {formatMoney(it.unitPriceNgn * it.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between text-[#5A5A5E] dark:text-[#A1A1A6]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(confirmedOrder.subtotalNgn, currency)}
                </span>
              </div>
              {confirmedOrder.discountNgn > 0 && (
                <div className="flex justify-between text-[#0B0B0C] dark:text-[#F4F4F1]">
                  <span>Discount ({confirmedOrder.appliedPromo})</span>
                  <span className="font-mono tabular-nums">
                    −{formatMoney(confirmedOrder.discountNgn, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5A5A5E] dark:text-[#A1A1A6]">
                <span>{confirmedOrder.deliveryName}</span>
                <span className="font-mono tabular-nums">
                  {confirmedOrder.deliveryFeeNgn === 0
                    ? 'Free'
                    : formatMoney(confirmedOrder.deliveryFeeNgn, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#E0E0DC] dark:border-[#222226] text-[15px] font-semibold">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(confirmedOrder.totalNgn, currency)}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E0E0DC] dark:border-[#222226] text-[12px] text-[#5A5A5E] dark:text-[#A1A1A6] space-y-1">
              <p className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">Shipping to</p>
              <p>{confirmedOrder.customer.name}</p>
              <p>{confirmedOrder.customer.phone} · {confirmedOrder.customer.email}</p>
              <p>{confirmedOrder.customer.address}</p>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full h-11 border border-[#0B0B0C] dark:border-[#F4F4F1] text-[13px] font-semibold hover:bg-[#0B0B0C] hover:text-white dark:hover:bg-[#F4F4F1] dark:hover:text-[#0B0B0C] transition-colors cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        ) : enrichedItems.length === 0 ? (
          /* Empty Bag State */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-10 h-10 text-[#9A9AA0] stroke-[1.3] mb-4" />
            <h3 className="font-display text-lg font-bold">Your bag is empty</h3>
            <p className="text-[14px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-1.5 max-w-[28ch]">
              Explore The Essentials Collection — heavyweight silhouettes built for everyday wear.
            </p>
            <button
              type="button"
              onClick={handleCloseDrawer}
              className="mt-6 h-11 px-6 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold cursor-pointer hover:opacity-90"
            >
              Shop new drop
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping progress strip */}
            {step === 'bag' && (
              <div className="px-6 py-3 bg-[#EFEFED] dark:bg-[#151518] border-b border-[#E0E0DC] dark:border-[#222226] shrink-0">
                <p className="text-[12px] text-[#45454A] dark:text-[#C5C5CA]">
                  {remainingForFree === 0 ? (
                    <span>Unlocked complimentary Nigeria delivery.</span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="font-mono font-medium tabular-nums text-[#0B0B0C] dark:text-white">
                        {formatMoney(remainingForFree, currency)}
                      </strong>{' '}
                      more for free Nigeria delivery.
                    </span>
                  )}
                </p>
                <div className="mt-2 h-[2px] w-full bg-[#D8D8D2] dark:bg-[#2A2A2F] overflow-hidden">
                  <div
                    className="h-full bg-[#0B0B0C] dark:bg-[#F4F4F1] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${freeProgress / 100})` }}
                  />
                </div>
              </div>
            )}

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto drawer-scroll px-6 py-5 space-y-6">
              {step === 'bag' ? (
                <>
                  {/* Line items */}
                  <div className="divide-y divide-[#E4E4E0] dark:divide-[#202025]">
                    {enrichedItems.map(({ item, product, colorway, maxStock }) => {
                      const resolvedFinish = item.finish ?? product.defaultFinish;
                      const unitPrice = getUnitPriceNgn(product, resolvedFinish);
                      return (
                      <div key={item.key} className="py-4 first:pt-0 flex gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(product, colorway.id, resolvedFinish);
                          }}
                          className="w-20 h-[106px] shrink-0 bg-[#E7E8E3] overflow-hidden cursor-pointer"
                        >
                          <ProductMedia
                            product={product}
                            colorway={colorway}
                            finish={resolvedFinish}
                            compact
                          />
                        </button>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenProduct(product, colorway.id, resolvedFinish);
                                }}
                                className="font-display font-semibold text-[14px] text-left truncate hover:underline cursor-pointer"
                              >
                                {product.name}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`Remove ${product.name}`}
                                className="text-[#7A7A80] hover:text-[#A63220] dark:hover:text-[#E06A56] transition-colors cursor-pointer shrink-0 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-0.5">
                              {FINISH_LABELS[resolvedFinish]} · {colorway.name}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {product.sizes.length > 1 ? (
                                <select
                                  aria-label={`Change size for ${product.name}`}
                                  value={item.size}
                                  onChange={(e) =>
                                    onChangeSize(item.key, e.target.value as SizeCode)
                                  }
                                  className="h-8 px-1.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] font-mono text-[11px] cursor-pointer"
                                >
                                  {product.sizes.map((sz) => (
                                    <option
                                      key={sz}
                                      value={sz}
                                      disabled={(product.stock[sz] ?? 0) <= 0}
                                    >
                                      {sz}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="h-8 px-2 inline-flex items-center border border-[#E0E0DC] dark:border-[#26262B] font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                                  OS
                                </span>
                              )}

                              <div className="inline-flex items-center border border-[#D4D4CE] dark:border-[#2C2C32] bg-white dark:bg-[#141416]">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.key, -1)}
                                  aria-label={`Decrease quantity of ${product.name}`}
                                  className="w-7 h-8 inline-flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-7 text-center font-mono text-[12px] tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={item.quantity >= maxStock}
                                  onClick={() => onUpdateQty(item.key, 1)}
                                  aria-label={`Increase quantity of ${product.name}`}
                                  className="w-7 h-8 inline-flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <span className="font-mono text-[13px] font-medium tabular-nums whitespace-nowrap">
                              {formatMoney(unitPrice * item.quantity, currency)}
                            </span>
                          </div>
                        </div>
                      </div>
                      );
                    })}
                  </div>

                  {/* Promo code */}
                  <div className="pt-4 border-t border-[#E0E0DC] dark:border-[#222226]">
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <label htmlFor="promo-input" className="sr-only">
                        Promo code
                      </label>
                      <input
                        id="promo-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoError('');
                        }}
                        placeholder="Promo code (e.g. FIRST10)"
                        className="flex-1 min-w-0 h-10 px-3 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] font-mono text-[12px] uppercase placeholder:normal-case placeholder:font-sans"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 border border-[#0B0B0C] dark:border-[#F4F4F1] text-[12px] font-semibold hover:bg-[#0B0B0C] hover:text-white dark:hover:bg-[#F4F4F1] dark:hover:text-[#0B0B0C] transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && (
                      <p className="mt-1.5 text-[12px] text-[#A63220] dark:text-[#E06A56]">
                        {promoError}
                      </p>
                    )}
                    {quote.promoMessage && !promoError && (
                      <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#0B0B0C] dark:text-[#F4F4F1]">
                        <span>{quote.promoMessage}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromoInput('');
                            setPromoInput('');
                          }}
                          className="underline text-[#5A5A5E] dark:text-[#A1A1A6] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Delivery zone options */}
                  <fieldset className="pt-4 border-t border-[#E0E0DC] dark:border-[#222226]">
                    <legend className="text-[12px] font-medium text-[#5A5A5E] dark:text-[#9A9AA0] mb-3">
                      Delivery zone
                    </legend>
                    <div className="space-y-2">
                      {DELIVERY_OPTIONS.map((opt) => {
                        const selected = deliveryId === opt.id;
                        const isFreeByThreshold =
                          quote.subtotalNgn >= FREE_DELIVERY_THRESHOLD_NGN && opt.freeEligible;
                        return (
                          <label
                            key={opt.id}
                            className={`flex items-start justify-between gap-3 p-3 border cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#0B0B0C] dark:border-[#F4F4F1] bg-white dark:bg-[#161619]'
                                : 'border-[#E0E0DC] dark:border-[#242429] hover:border-[#A1A1A6]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <input
                                type="radio"
                                name="delivery-zone"
                                checked={selected}
                                onChange={() => setDeliveryId(opt.id)}
                                className="mt-1 accent-[#0B0B0C] dark:accent-[#F4F4F1]"
                              />
                              <div className="min-w-0">
                                <p className="text-[13px] font-medium leading-snug">{opt.name}</p>
                                <p className="text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-0.5">
                                  {opt.region} · {opt.eta}
                                </p>
                              </div>
                            </div>
                            <span className="font-mono text-[12px] tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                              {opt.feeNgn === 0 || isFreeByThreshold
                                ? 'Free'
                                : formatMoney(opt.feeNgn, currency)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                </>
              ) : (
                /* STEP 2: Checkout customer form */
                <form
                  id="checkout-details-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handlePaystackCheckout();
                  }}
                  className="space-y-4"
                  noValidate
                >
                  <div className="p-3.5 bg-[#EFEFED] dark:bg-[#161619] border border-[#E0E0DC] dark:border-[#242429] flex items-center justify-between text-[12px]">
                    <div>
                      <p className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                        {selectedDelivery.name}
                      </p>
                      <p className="text-[#5A5A5E] dark:text-[#9A9AA0]">{selectedDelivery.eta}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="underline cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  <div>
                    <label htmlFor="ck-name" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                      Full name
                    </label>
                    <input
                      id="ck-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Tobi Adeyemi"
                      className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="ck-phone" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                        Phone number
                      </label>
                      <input
                        id="ck-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+234 801 234 5678"
                        className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ck-email" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                        Email address
                      </label>
                      <input
                        id="ck-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="tobi@example.com"
                        className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                      />
                    </div>
                  </div>

                  {selectedDelivery.id !== 'studio-pickup' && (
                    <div>
                      <label htmlFor="ck-addr" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                        Delivery address
                      </label>
                      <textarea
                        id="ck-addr"
                        rows={2}
                        required
                        autoComplete="street-address"
                        value={form.address}
                        onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                        placeholder="Street, estate/landmark, city, state, country"
                        className="w-full p-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px] resize-none"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="ck-note" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                      Rider / studio note (optional)
                    </label>
                    <input
                      id="ck-note"
                      type="text"
                      value={form.note}
                      onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                      placeholder="Call at gate, gift wrap, preferred time..."
                      className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-[12px] text-[#525257] dark:text-[#A1A1A6] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={rememberDetails}
                      onChange={(e) => setRememberDetails(e.target.checked)}
                      className="accent-[#0B0B0C] dark:accent-[#F4F4F1]"
                    />
                    <span>Save shipping details in this browser for faster drops</span>
                  </label>

                  {formError && (
                    <p
                      role="alert"
                      className="p-3 border border-[#A63220]/40 bg-[#A63220]/8 text-[12px] text-[#A63220] dark:text-[#F08675]"
                    >
                      {formError}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Sticky Drawer Summary Footer */}
            <div className="px-6 py-5 border-t border-[#E0E0DC] dark:border-[#222226] bg-[#F7F7F5] dark:bg-[#0E0E10] shrink-0 space-y-4">
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#5A5A5E] dark:text-[#A1A1A6]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(quote.subtotalNgn, currency)}
                  </span>
                </div>
                {quote.discountNgn > 0 && (
                  <div className="flex justify-between text-[#0B0B0C] dark:text-[#F4F4F1]">
                    <span>Discount ({quote.appliedPromo})</span>
                    <span className="font-mono tabular-nums">
                      −{formatMoney(quote.discountNgn, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A5A5E] dark:text-[#A1A1A6]">
                  <span>Delivery</span>
                  <span className="font-mono tabular-nums">
                    {quote.deliveryFeeNgn === 0
                      ? 'Free'
                      : formatMoney(quote.deliveryFeeNgn, currency)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E0E0DC] dark:border-[#222226] text-[15px] font-semibold">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(quote.totalNgn, currency)}
                  </span>
                </div>
              </div>

              {step === 'bag' ? (
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[14px] font-semibold hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
                >
                  Continue to checkout
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => void handlePaystackCheckout()}
                    className="w-full h-12 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {processing
                        ? 'Verifying with server...'
                        : `Pay ${formatMoney(quote.totalNgn, 'NGN')} with Paystack`}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleWhatsAppCheckout}
                    className="w-full h-11 border border-[#0B0B0C] dark:border-[#F4F4F1] text-[#0B0B0C] dark:text-[#F4F4F1] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-black/5 dark:hover:bg-white/8 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order on WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
