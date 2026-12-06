import { useEffect, useState, type FormEvent } from 'react';
import { Bookmark, Check, Package, Trash2, X } from 'lucide-react';
import {
  FINISH_LABELS,
  formatMoney,
  type CurrencyCode,
  type DesignFinish,
  type Product,
  type SizeCode,
} from '../data/catalog';
import type { CustomerDetails, OrderRecord } from '../types/store';
import { ProductMedia } from './ProductMedia';

interface AccountDrawerProps {
  open: boolean;
  initialTab: 'saved' | 'orders' | 'address';
  products: Product[];
  savedIds: string[];
  orders: OrderRecord[];
  customerDetails: CustomerDetails;
  currency: CurrencyCode;
  onClose: () => void;
  onToggleSave: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, colorwayId: string, size: SizeCode, finish: DesignFinish) => void;
  onSaveCustomerDetails: (details: CustomerDetails) => void;
}

export function AccountDrawer({
  open,
  initialTab,
  products,
  savedIds,
  orders,
  customerDetails,
  currency,
  onClose,
  onToggleSave,
  onOpenProduct,
  onQuickAdd,
  onSaveCustomerDetails,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<'saved' | 'orders' | 'address'>(initialTab);
  const [form, setForm] = useState<CustomerDetails>(customerDetails);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    setForm(customerDetails);
  }, [customerDetails]);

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

  if (!open) return null;

  const savedProducts = savedIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleSaveAddress = (e: FormEvent) => {
    e.preventDefault();
    onSaveCustomerDetails(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved pieces and orders"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] h-full bg-[#F7F7F5] dark:bg-[#0E0E10] text-[#0B0B0C] dark:text-[#F4F4F1] border-l border-[#DCDCD7] dark:border-[#242429] flex flex-col shadow-2xl"
      >
        <header className="px-6 h-16 border-b border-[#E0E0DC] dark:border-[#222226] flex items-center justify-between shrink-0">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em]">Member pass</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="w-9 h-9 -mr-1 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#A1A1A6] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Clean segmented tabs */}
        <div
          className="px-6 py-3 border-b border-[#E0E0DC] dark:border-[#222226] grid grid-cols-3 gap-1 shrink-0"
          role="tablist"
        >
          {(
            [
              { id: 'saved', label: `Saved (${savedProducts.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'address', label: 'Address' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-9 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                  : 'text-[#5A5A5E] dark:text-[#A1A1A6] hover:bg-black/5 dark:hover:bg-white/6'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto drawer-scroll p-6">
          {tab === 'saved' &&
            (savedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <Bookmark className="w-9 h-9 text-[#9A9AA0] stroke-[1.3] mb-3" />
                <p className="font-display font-bold text-[16px]">No saved pieces yet</p>
                <p className="text-[13px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-1 max-w-[26ch]">
                  Tap the bookmark icon on any piece to keep your drop shortlist ready.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4E4E0] dark:divide-[#202025]">
                {savedProducts.map((product) => {
                  const defaultSize =
                    product.sizes.find((s) => (product.stock[s] ?? 0) > 0) ?? product.sizes[0];
                  return (
                    <div key={product.id} className="py-4 first:pt-0 flex gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(product);
                        }}
                        className="w-20 h-[106px] shrink-0 bg-[#E6E7E2] overflow-hidden cursor-pointer"
                      >
                        <ProductMedia
                          product={product}
                          colorway={product.colorways[0]}
                          finish={product.defaultFinish}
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
                                onOpenProduct(product);
                              }}
                              className="font-display font-semibold text-[14px] text-left truncate hover:underline cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleSave(product.id)}
                              aria-label={`Remove ${product.name} from saved`}
                              className="text-[#7A7A80] hover:text-[#A63220] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="font-mono text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-0.5 tabular-nums">
                            {formatMoney(product.priceNgn, currency)} · {FINISH_LABELS[product.defaultFinish]}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() =>
                              onQuickAdd(
                                product,
                                product.colorways[0].id,
                                defaultSize,
                                product.defaultFinish
                              )
                            }
                            className="h-8 px-3 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[12px] font-medium cursor-pointer hover:opacity-90"
                          >
                            Add ({defaultSize})
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenProduct(product);
                            }}
                            className="h-8 px-3 border border-[#D4D4CE] dark:border-[#2C2C32] text-[12px] cursor-pointer hover:border-[#0B0B0C] dark:hover:border-white"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

          {tab === 'orders' &&
            (orders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <Package className="w-9 h-9 text-[#9A9AA0] stroke-[1.3] mb-3" />
                <p className="font-display font-bold text-[16px]">No orders placed yet</p>
                <p className="text-[13px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-1 max-w-[28ch]">
                  Your completed Paystack and WhatsApp order receipts will appear here for easy
                  tracking.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => (
                  <div
                    key={order.reference}
                    className="p-4 bg-white dark:bg-[#141416] border border-[#E0E0DC] dark:border-[#242429] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[13px] font-medium">{order.id}</p>
                        <p className="text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                          {new Date(order.createdAt).toLocaleDateString('en-NG', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}{' '}
                          · {order.status}
                        </p>
                      </div>
                      <span className="font-mono text-[13px] font-medium tabular-nums">
                        {formatMoney(order.totalNgn, currency)}
                      </span>
                    </div>

                    <div className="text-[12px] text-[#525257] dark:text-[#A1A1A6] space-y-1 border-t border-[#ECECE8] dark:border-[#222226] pt-2.5">
                      {order.items.map((it) => (
                        <p key={`${it.productId}-${it.size}-${it.colorwayName}-${it.finish ?? 'logo'}`}>
                          {it.quantity}× {it.name} ({FINISH_LABELS[it.finish ?? 'logo']}, {it.colorwayName}, {it.size})
                        </p>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0] pt-2 border-t border-[#ECECE8] dark:border-[#222226]">
                      <span>{order.deliveryName}</span>
                      <span>ETA: {order.deliveryEta}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {tab === 'address' && (
            <form onSubmit={handleSaveAddress} className="space-y-4">
              <p className="text-[13px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                Stored locally in your browser to pre-fill checkout on future drops.
              </p>

              <div>
                <label htmlFor="acc-name" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                  Full name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                />
              </div>

              <div>
                <label htmlFor="acc-phone" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                  Phone number
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+234 801 234 5678"
                  className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                />
              </div>

              <div>
                <label htmlFor="acc-email" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                  Email address
                </label>
                <input
                  id="acc-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px]"
                />
              </div>

              <div>
                <label htmlFor="acc-addr" className="block text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mb-1.5">
                  Default delivery address
                </label>
                <textarea
                  id="acc-addr"
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  placeholder="Street, city, state, country"
                  className="w-full p-3.5 bg-white dark:bg-[#141416] border border-[#D4D4CE] dark:border-[#2C2C32] text-[14px] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Details saved</span>
                  </>
                ) : (
                  <span>Save details</span>
                )}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
