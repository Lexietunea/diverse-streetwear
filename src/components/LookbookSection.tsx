import { useEffect, useState } from 'react';
import { ArrowRight, Check, ShoppingBag, X } from 'lucide-react';
import {
  FINISH_LABELS,
  formatMoney,
  getUnitPriceNgn,
  LOOKBOOK_ENTRIES,
  type CurrencyCode,
  type DesignFinish,
  type LookbookEntry,
  type Product,
  type SizeCode,
} from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface LookbookSectionProps {
  products: Product[];
  currency: CurrencyCode;
  onAddToBag: (product: Product, colorwayId: string, size: SizeCode, finish: DesignFinish) => void;
  onOpenProduct: (product: Product, colorwayId?: string, finish?: DesignFinish) => void;
}

export function LookbookSection({
  products,
  currency,
  onAddToBag,
  onOpenProduct,
}: LookbookSectionProps) {
  const [activeLook, setActiveLook] = useState<LookbookEntry | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeCode>>({});
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, DesignFinish>>({});
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activeLook) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLook(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeLook]);

  const handleOpenLook = (entry: LookbookEntry) => {
    const defaultSizes: Record<string, SizeCode> = {};
    const defaultFinishes: Record<string, DesignFinish> = {};
    for (const item of entry.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) continue;
      const inStockDefault =
        (prod.stock[item.sizeWorn] ?? 0) > 0
          ? item.sizeWorn
          : prod.sizes.find((s) => (prod.stock[s] ?? 0) > 0) ?? item.sizeWorn;
      defaultSizes[item.productId] = inStockDefault;
      defaultFinishes[item.productId] = item.finish;
    }
    setSelectedSizes(defaultSizes);
    setSelectedFinishes(defaultFinishes);
    setActiveLook(entry);
  };

  const handleQuickAddLookItem = (
    product: Product,
    colorwayId: string,
    size: SizeCode,
    finish: DesignFinish
  ) => {
    if ((product.stock[size] ?? 0) <= 0) return;
    onAddToBag(product, colorwayId, size, finish);
    const key = `${product.id}-${size}-${finish}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === key ? null : curr));
    }, 1200);
  };

  const [lead, second, third, fourth] = LOOKBOOK_ENTRIES;

  return (
    <section id="look" className="scroll-mt-20 w-full py-16 sm:py-24 lg:py-28">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#E0E0DC] dark:border-[#222226]">
          <div>
            <p className="text-[13px] font-medium text-[#5A5A5E] dark:text-[#9A9AA0] mb-2.5">
              Lookbook · Season 01
            </p>
            <h2 className="font-display font-extrabold text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.03em] text-[#0B0B0C] dark:text-[#F4F4F1]">
              Real people. Real style.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => handleOpenLook(lead)}
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0B0B0C] dark:text-[#F4F4F1] hover:opacity-70 transition-opacity self-start sm:self-end cursor-pointer"
          >
            <span>Shop the featured looks</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Asymmetric editorial grid with balanced heights */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <button
            type="button"
            onClick={() => handleOpenLook(lead)}
            className="lg:col-span-7 group relative overflow-hidden bg-[#E6E7E2] dark:bg-[#19191C] text-left cursor-pointer aspect-[16/11] lg:aspect-auto lg:min-h-[540px]"
          >
            {failedImages[lead.id] ? (
              <div className="w-full h-full bg-[#1C1C1F]" />
            ) : (
              <img
                src={lead.image}
                alt={lead.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((p) => ({ ...p, [lead.id]: true }))}
                className={`w-full h-full object-cover ${lead.objectPosition} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]`}
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent"
            />
            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="font-mono text-[11px] text-white/75">
                  {lead.index} · {lead.location} · {lead.items.length} pieces
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] mt-1">
                  {lead.title}
                </h3>
              </div>
              <span className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#F4F4F1] text-[#0B0B0C] text-[12px] font-semibold whitespace-nowrap shrink-0 group-hover:bg-white transition-colors">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Shop look</span>
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleOpenLook(second)}
            className="lg:col-span-5 group relative overflow-hidden bg-[#E6E7E2] dark:bg-[#19191C] text-left cursor-pointer aspect-[3/4] lg:aspect-auto lg:min-h-[540px]"
          >
            {failedImages[second.id] ? (
              <div className="w-full h-full bg-[#1C1C1F]" />
            ) : (
              <img
                src={second.image}
                alt={second.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((p) => ({ ...p, [second.id]: true }))}
                className={`w-full h-full object-cover ${second.objectPosition} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]`}
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent"
            />
            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="font-mono text-[11px] text-white/75">
                  {second.index} · {second.location} · {second.items.length} pieces
                </p>
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] mt-1">
                  {second.title}
                </h3>
              </div>
              <span className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-[#F4F4F1] text-[#0B0B0C] text-[12px] font-semibold whitespace-nowrap shrink-0 group-hover:bg-white transition-colors">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Shop look</span>
              </span>
            </div>
          </button>

          {/* Bottom studio spotlight cards (Bags & Headwarmers with live brand emblem!) */}
          {[third, fourth].map((entry) => {
            const heroProduct = products.find((p) => p.id === entry.items[0]?.productId);
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleOpenLook(entry)}
                className="lg:col-span-6 group grid grid-cols-12 items-stretch bg-[#EFEFED] dark:bg-[#141416] border border-[#E0E0DC] dark:border-[#222226] text-left cursor-pointer overflow-hidden hover:border-[#0B0B0C]/40 dark:hover:border-[#F4F4F1]/35 transition-colors"
              >
                <div className="col-span-5 aspect-[3/4] overflow-hidden bg-[#E7E8E3] dark:bg-[#19191C]">
                  {heroProduct ? (
                    <ProductMedia
                      product={heroProduct}
                      colorway={heroProduct.colorways[0]}
                      finish={entry.items[0].finish}
                      imgClassName="group-hover:scale-[1.04]"
                    />
                  ) : (
                    !failedImages[entry.id] && (
                      <img
                        src={entry.image}
                        alt={entry.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((p) => ({ ...p, [entry.id]: true }))}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )
                  )}
                </div>
                <div className="col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                      {entry.index} · {entry.location}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0B0B0C] dark:text-[#F4F4F1] mt-2">
                      {entry.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] sm:text-[14px] leading-[1.6] text-[#525257] dark:text-[#A1A1A6]">
                      {entry.caption}
                    </p>
                  </div>
                  <div className="pt-5 flex items-center justify-between text-[13px] font-medium text-[#0B0B0C] dark:text-[#F4F4F1] border-t border-[#DFDFDB] dark:border-[#242429]">
                    <span>Shop {entry.items.length} pieces</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shop the Look Modal */}
      {activeLook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="look-modal-title"
          onClick={() => setActiveLook(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full h-full sm:h-auto sm:max-h-[90vh] max-w-5xl bg-[#F7F7F5] dark:bg-[#0E0E10] text-[#0B0B0C] dark:text-[#F4F4F1] border border-[#DCDCD7] dark:border-[#26262B] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
          >
            <div className="lg:col-span-6 relative bg-[#E7E8E3] dark:bg-[#161619] min-h-[260px] max-h-[42vh] lg:max-h-none overflow-hidden">
              {activeLook.id === 'look-03' || activeLook.id === 'look-04' ? (
                (() => {
                  const p = products.find((x) => x.id === activeLook.items[0]?.productId);
                  return p ? (
                    <ProductMedia
                      product={p}
                      colorway={p.colorways[0]}
                      finish={activeLook.items[0].finish}
                    />
                  ) : null;
                })()
              ) : (
                <img
                  src={activeLook.image}
                  alt={activeLook.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${activeLook.objectPosition}`}
                />
              )}
              {activeLook.items.map((item, idx) => (
                <span
                  key={item.productId}
                  aria-hidden="true"
                  style={{ left: `${item.hotspot.x}%`, top: `${item.hotspot.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#0B0B0C]/90 text-[#F4F4F1] border border-white/70 font-mono text-[11px] flex items-center justify-center shadow-md"
                >
                  {idx + 1}
                </span>
              ))}
            </div>

            <div className="lg:col-span-6 flex flex-col max-h-[58vh] lg:max-h-[90vh]">
              <div className="px-6 py-5 border-b border-[#E0E0DC] dark:border-[#222226] flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                    Look {activeLook.index} · {activeLook.location}
                  </p>
                  <h3 id="look-modal-title" className="font-display text-xl font-bold mt-0.5">
                    {activeLook.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLook(null)}
                  aria-label="Close lookbook"
                  className="w-9 h-9 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#A1A1A6] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto drawer-scroll space-y-6 flex-1">
                <p className="text-[14px] leading-[1.6] text-[#525257] dark:text-[#A1A1A6]">
                  {activeLook.caption}
                </p>

                <div className="divide-y divide-[#E0E0DC] dark:divide-[#222226]">
                  {activeLook.items.map((item, idx) => {
                    const product = products.find((p) => p.id === item.productId);
                    if (!product) return null;
                    const colorway =
                      product.colorways.find((c) => c.id === item.colorwayId) ??
                      product.colorways[0];
                    const chosenSize = selectedSizes[product.id] ?? item.sizeWorn;
                    const chosenFinish = selectedFinishes[product.id] ?? item.finish;
                    const unitPrice = getUnitPriceNgn(product, chosenFinish);
                    const isAdded = addedKey === `${product.id}-${chosenSize}-${chosenFinish}`;
                    const outOfStock = (product.stock[chosenSize] ?? 0) <= 0;

                    return (
                      <div key={product.id} className="py-5 first:pt-2 flex gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLook(null);
                            onOpenProduct(product, colorway.id, chosenFinish);
                          }}
                          className="w-20 h-[106px] shrink-0 overflow-hidden bg-[#E7E8E3] cursor-pointer"
                        >
                          <ProductMedia
                            product={product}
                            colorway={colorway}
                            finish={chosenFinish}
                            compact
                          />
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                                0{idx + 1} · {colorway.name} · {FINISH_LABELS[chosenFinish]}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveLook(null);
                                  onOpenProduct(product, colorway.id, chosenFinish);
                                }}
                                className="font-display font-semibold text-[15px] hover:underline text-left mt-0.5 cursor-pointer"
                              >
                                {product.name}
                              </button>
                            </div>
                            <span className="font-mono text-[13px] tabular-nums whitespace-nowrap">
                              {formatMoney(unitPrice, currency)}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center gap-1">
                            {product.availableFinishes.map((fin) => (
                              <button
                                key={fin}
                                type="button"
                                onClick={() =>
                                  setSelectedFinishes((prev) => ({ ...prev, [product.id]: fin }))
                                }
                                className={`px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                                  chosenFinish === fin
                                    ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                                    : 'border border-[#D4D4CE] dark:border-[#2C2C32] text-[#5A5A5E] dark:text-[#A1A1A6]'
                                }`}
                              >
                                {FINISH_LABELS[fin]}
                              </button>
                            ))}
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <div className="flex items-center border border-[#D4D4CE] dark:border-[#2C2C32]">
                              {product.sizes.map((sz) => {
                                const empty = (product.stock[sz] ?? 0) <= 0;
                                const active = chosenSize === sz;
                                return (
                                  <button
                                    key={sz}
                                    type="button"
                                    disabled={empty}
                                    onClick={() =>
                                      setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                                    }
                                    className={`px-2.5 h-8 font-mono text-[11px] tabular-nums transition-colors ${
                                      empty
                                        ? 'opacity-35 line-through cursor-not-allowed'
                                        : active
                                        ? 'bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] cursor-pointer'
                                        : 'hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer'
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              disabled={outOfStock}
                              onClick={() =>
                                handleQuickAddLookItem(
                                  product,
                                  colorway.id,
                                  chosenSize,
                                  chosenFinish
                                )
                              }
                              className="h-8 px-3.5 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[12px] font-medium inline-flex items-center gap-1.5 hover:opacity-85 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <span>Add to bag</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#E0E0DC] dark:border-[#222226] flex items-center justify-between text-[12px] font-mono">
                <div className="flex items-center gap-2">
                  {LOOKBOOK_ENTRIES.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => handleOpenLook(l)}
                      className={`px-2 py-1 cursor-pointer transition-colors ${
                        l.id === activeLook.id
                          ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                          : 'text-[#5A5A5E] dark:text-[#9A9AA0] hover:text-[#0B0B0C] dark:hover:text-white'
                      }`}
                    >
                      {l.index}
                    </button>
                  ))}
                </div>
                <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Press Esc to close</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
