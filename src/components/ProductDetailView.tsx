import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  Maximize2,
  Ruler,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  FINISH_DESCRIPTIONS,
  FINISH_LABELS,
  formatMoney,
  FREE_DELIVERY_THRESHOLD_NGN,
  getUnitPriceNgn,
  type CurrencyCode,
  type DesignFinish,
  type Product,
  type SizeCode,
} from '../data/catalog';
import { TechnicalSpecPlate } from './BrandMark';
import { ProductMedia } from './ProductMedia';

interface ProductDetailViewProps {
  product: Product;
  initialColorwayId?: string;
  initialFinish?: DesignFinish;
  allProducts: Product[];
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onBack: () => void;
  onAddToBag: (product: Product, colorwayId: string, size: SizeCode, finish: DesignFinish) => void;
  onOpenProduct: (product: Product, colorwayId?: string, finish?: DesignFinish) => void;
  onOpenSizeGuide: (tab: 'tops' | 'bottoms') => void;
}

type GallerySlide = 'studio' | 'editorial' | 'spec';

export function ProductDetailView({
  product,
  initialColorwayId,
  initialFinish,
  allProducts,
  currency,
  isSaved,
  onToggleSave,
  onBack,
  onAddToBag,
  onOpenProduct,
  onOpenSizeGuide,
}: ProductDetailViewProps) {
  const [colorwayId, setColorwayId] = useState(initialColorwayId ?? product.colorways[0].id);
  const [finish, setFinish] = useState<DesignFinish>(() =>
    initialFinish && product.availableFinishes.includes(initialFinish)
      ? initialFinish
      : product.defaultFinish
  );
  const [selectedSize, setSelectedSize] = useState<SizeCode>(() => {
    const firstInStock = product.sizes.find((s) => (product.stock[s] ?? 0) > 0);
    return firstInStock ?? product.sizes[0];
  });
  const [activeSlide, setActiveSlide] = useState<GallerySlide>('studio');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'care' | 'shipping' | null>(
    'details'
  );
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyDone, setNotifyDone] = useState<string | null>(null);

  useEffect(() => {
    setColorwayId(initialColorwayId ?? product.colorways[0].id);
    setFinish(
      initialFinish && product.availableFinishes.includes(initialFinish)
        ? initialFinish
        : product.defaultFinish
    );
    const firstInStock = product.sizes.find((s) => (product.stock[s] ?? 0) > 0);
    setSelectedSize(firstInStock ?? product.sizes[0]);
    setActiveSlide('studio');
    setAddedFeedback(false);
    setNotifyDone(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, initialColorwayId, initialFinish]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  const activeColorway =
    product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0];
  const unitPriceNgn = getUnitPriceNgn(product, finish);
  const sizeStock = product.stock[selectedSize] ?? 0;
  const isOut = sizeStock <= 0;
  const isLow = sizeStock > 0 && sizeStock <= 3;
  const showSizeGuide = product.category !== 'Bags' && product.category !== 'Headwear';

  const pairings = product.pairWith
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleAdd = () => {
    if (isOut) return;
    onAddToBag(product, activeColorway.id, selectedSize, finish);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleRestockSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = notifyEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) return;
    setNotifyDone(`We'll email ${cleaned} the moment size ${selectedSize} restocks.`);
    setNotifyEmail('');
  };

  const gallerySlides: { id: GallerySlide; label: string }[] = [
    { id: 'studio', label: 'Studio view' },
    { id: 'editorial', label: 'Editorial' },
    { id: 'spec', label: 'Technical flat' },
  ];

  return (
    <section className="w-full pb-28 lg:pb-24" aria-live="polite">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
        {/* Clean breadcrumb bar */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E0E0DC] dark:border-[#222226] text-[13px]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-medium text-[#0B0B0C] dark:text-[#F4F4F1] hover:opacity-70 transition-opacity cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to collection</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-[#5A5A5E] dark:text-[#9A9AA0] font-mono text-[12px]">
            <span>{product.collection}</span>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0B0B0C] dark:text-[#F4F4F1]">{product.sku}</span>
          </div>
        </div>

        {/* Sticky gallery left + contiguous purchase module right */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left gallery column */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0">
              {gallerySlides.map((slide) => {
                const active = activeSlide === slide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(slide.id)}
                    aria-label={slide.label}
                    aria-pressed={active}
                    className={`relative aspect-[3/4] w-20 sm:w-full overflow-hidden border transition-all cursor-pointer ${
                      active
                        ? 'border-[#0B0B0C] dark:border-[#F4F4F1] opacity-100'
                        : 'border-[#E0E0DC] dark:border-[#26262B] opacity-60 hover:opacity-100'
                    }`}
                  >
                    {slide.id === 'spec' ? (
                      <div className="w-full h-full bg-[#E6E7E2] dark:bg-[#17171A] flex flex-col items-center justify-center p-2 text-[9px] font-mono text-[#0B0B0C] dark:text-[#F4F4F1] text-center">
                        <span>SPEC</span>
                        <span className="opacity-60 mt-0.5">{product.gsm}G</span>
                      </div>
                    ) : (
                      <ProductMedia
                        product={product}
                        colorway={activeColorway}
                        finish={finish}
                        variant={slide.id}
                        compact
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1 aspect-[3/4] bg-[#E7E8E3] dark:bg-[#19191C] overflow-hidden">
              {activeSlide === 'spec' ? (
                <TechnicalSpecPlate
                  category={product.category}
                  sku={product.sku}
                  gsm={product.gsm}
                  name={product.name}
                />
              ) : (
                <ProductMedia
                  product={product}
                  colorway={activeColorway}
                  finish={finish}
                  variant={activeSlide}
                  priority
                />
              )}

              {activeSlide !== 'spec' && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Enlarge product image"
                  className="absolute bottom-4 right-4 h-9 px-3 bg-[#F7F7F5]/90 dark:bg-[#0B0B0C]/85 text-[#0B0B0C] dark:text-[#F4F4F1] backdrop-blur-sm border border-black/10 dark:border-white/15 inline-flex items-center gap-1.5 text-[11px] font-mono cursor-pointer hover:opacity-90"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>
              )}
            </div>
          </div>

          {/* Right contiguous purchase module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col">
            <div className="flex items-center gap-2 text-[12px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0]">
              <span>{product.collection}</span>
              <span aria-hidden="true">·</span>
              <span>{product.gsm} GSM</span>
              <span aria-hidden="true">·</span>
              <span>{product.fit}</span>
            </div>

            <div className="mt-2.5 flex items-start justify-between gap-4">
              <h1 className="font-display font-extrabold text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.06] tracking-[-0.03em] text-[#0B0B0C] dark:text-[#F4F4F1]">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                aria-label={isSaved ? 'Remove from saved pieces' : 'Save piece'}
                aria-pressed={isSaved}
                className="w-10 h-10 shrink-0 inline-flex items-center justify-center border border-[#DCDCD7] dark:border-[#28282D] text-[#0B0B0C] dark:text-[#F4F4F1] hover:border-[#0B0B0C] dark:hover:border-[#F4F4F1] transition-colors cursor-pointer"
              >
                <Bookmark className="w-[17px] h-[17px]" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-[22px] font-medium tabular-nums text-[#0B0B0C] dark:text-[#F4F4F1]">
                {formatMoney(unitPriceNgn, currency)}
              </span>
              {currency !== 'NGN' && (
                <span className="font-mono text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] tabular-nums">
                  (Charged {formatMoney(unitPriceNgn, 'NGN')} via Paystack)
                </span>
              )}
            </div>

            <p className="mt-5 text-[15px] leading-[1.65] text-[#45454A] dark:text-[#B4B4BA]">
              {product.description}
            </p>

            {/* Brand Design / Plain finish selector */}
            <div className="mt-7 pt-6 border-t border-[#E0E0DC] dark:border-[#222226]">
              <div className="flex items-center justify-between text-[13px] mb-3">
                <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Design edition</span>
                <span className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                  {FINISH_LABELS[finish]}
                </span>
              </div>
              <div
                className={`grid gap-2 ${
                  product.availableFinishes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {product.availableFinishes.map((fin) => {
                  const selected = fin === finish;
                  const price = getUnitPriceNgn(product, fin);
                  return (
                    <button
                      key={fin}
                      type="button"
                      onClick={() => {
                        setFinish(fin);
                        setActiveSlide('studio');
                      }}
                      aria-pressed={selected}
                      className={`p-3 border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0B0B0C] text-[#F4F4F1] border-[#0B0B0C] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] dark:border-[#F4F4F1]'
                          : 'border-[#D4D4CE] dark:border-[#2C2C32] bg-white dark:bg-[#141416] text-[#0B0B0C] dark:text-[#F4F4F1] hover:border-[#0B0B0C] dark:hover:border-[#F4F4F1]'
                      }`}
                    >
                      <span className="block text-[13px] font-semibold">{FINISH_LABELS[fin]}</span>
                      <span
                        className={`block font-mono text-[11px] tabular-nums mt-0.5 ${
                          selected ? 'opacity-78' : 'text-[#5A5A5E] dark:text-[#9A9AA0]'
                        }`}
                      >
                        {formatMoney(price, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                {FINISH_DESCRIPTIONS[finish]}
              </p>
            </div>

            {/* Colourway selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[13px] mb-3">
                <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Colour</span>
                <span className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                  {activeColorway.name}
                </span>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                {product.colorways.map((cw) => {
                  const active = cw.id === activeColorway.id;
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => {
                        setColorwayId(cw.id);
                        setActiveSlide('studio');
                      }}
                      aria-label={`Select colour ${cw.name}`}
                      aria-pressed={active}
                      title={cw.name}
                      className={`w-9 h-9 rounded-full p-[3px] transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#0B0B0C] dark:ring-[#F4F4F1] ring-offset-2 ring-offset-[#F7F7F5] dark:ring-offset-[#0B0B0C]'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border"
                        style={{
                          backgroundColor: cw.hex,
                          borderColor: cw.borderHex ?? 'rgba(0,0,0,0.16)',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size selector with live stock indicator */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[13px] mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Size</span>
                  <span className="font-mono font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">
                    {selectedSize}
                  </span>
                  <span aria-hidden="true" className="text-[#9A9AA0]">·</span>
                  <span
                    className={`text-[12px] font-medium ${
                      isOut
                        ? 'text-[#A63220] dark:text-[#E06A56]'
                        : isLow
                        ? 'text-[#9B4D18] dark:text-[#E5A26A]'
                        : 'text-[#5A5A5E] dark:text-[#9A9AA0]'
                    }`}
                  >
                    {isOut
                      ? 'Sold out'
                      : isLow
                      ? `Only ${sizeStock} left`
                      : `In stock (${sizeStock})`}
                  </span>
                </div>

                {showSizeGuide && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenSizeGuide(product.category === 'Bottoms' ? 'bottoms' : 'tops')
                    }
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0B0B0C] dark:text-[#F4F4F1] underline underline-offset-4 hover:opacity-70 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size guide & fit</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const qty = product.stock[size] ?? 0;
                  const empty = qty <= 0;
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setNotifyDone(null);
                      }}
                      className={`min-w-[54px] flex-1 h-11 px-3 font-mono text-[12px] tabular-nums border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B0B0C] text-[#F4F4F1] border-[#0B0B0C] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] dark:border-[#F4F4F1]'
                          : empty
                          ? 'border-[#E0E0DC] dark:border-[#242429] text-[#9A9AA0] dark:text-[#58585F] line-through hover:border-[#9A9AA0]'
                          : 'border-[#D4D4CE] dark:border-[#2C2C32] text-[#0B0B0C] dark:text-[#F4F4F1] hover:border-[#0B0B0C] dark:hover:border-[#F4F4F1]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                {product.modelNote}
              </p>
            </div>

            {/* Primary CTA or Restock alert form */}
            <div className="mt-6">
              {isOut ? (
                <div className="p-4 border border-[#DCDCD7] dark:border-[#28282D] bg-white dark:bg-[#141416]">
                  <div className="flex items-center gap-2 text-[13px] font-medium">
                    <Bell className="w-4 h-4" />
                    <span>Size {selectedSize} is currently sold out</span>
                  </div>
                  {notifyDone ? (
                    <p className="mt-2 text-[13px] text-[#45454A] dark:text-[#B4B4BA]">
                      {notifyDone}
                    </p>
                  ) : (
                    <form onSubmit={handleRestockSubmit} className="mt-3 flex gap-2">
                      <input
                        type="email"
                        required
                        value={notifyEmail}
                        onChange={(e) => setNotifyEmail(e.target.value)}
                        placeholder="Email for restock alert"
                        className="flex-1 min-w-0 h-10 px-3 text-[13px] bg-[#F7F7F5] dark:bg-[#0B0B0C] border border-[#D4D4CE] dark:border-[#2C2C32]"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Notify me
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full h-13 px-6 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[14px] font-semibold tracking-[-0.01em] inline-flex items-center justify-center gap-2.5 hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>
                        Added — {FINISH_LABELS[finish]} · {selectedSize}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>Add to bag</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatMoney(unitPriceNgn, currency)}
                      </span>
                    </>
                  )}
                </button>
              )}

              <div className="mt-4 flex flex-col gap-2 text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Free Nigeria delivery on orders over{' '}
                    <span className="font-mono tabular-nums">
                      {formatMoney(FREE_DELIVERY_THRESHOLD_NGN, currency)}
                    </span>
                    . Same-day Lagos pickup available.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Paystack verified checkout or direct WhatsApp studio ordering.</span>
                </div>
              </div>
            </div>

            {/* Key spec summary matrix */}
            <div className="mt-8 grid grid-cols-2 gap-4 py-5 border-y border-[#E0E0DC] dark:border-[#222226]">
              {product.specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">{spec.label}</p>
                  <p className="font-mono text-[13px] font-medium mt-0.5 text-[#0B0B0C] dark:text-[#F4F4F1]">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Collapsible detail accordions */}
            <div className="divide-y divide-[#E0E0DC] dark:divide-[#222226]">
              {[
                {
                  id: 'details' as const,
                  title: 'Construction & details',
                  content: (
                    <ul className="space-y-2 text-[13px] text-[#45454A] dark:text-[#B4B4BA] list-disc pl-4">
                      {product.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  id: 'care' as const,
                  title: 'Garment care',
                  content: (
                    <ul className="space-y-2 text-[13px] text-[#45454A] dark:text-[#B4B4BA] list-disc pl-4">
                      {product.careNotes.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  ),
                },
                {
                  id: 'shipping' as const,
                  title: 'Delivery, pickup & exchanges',
                  content: (
                    <div className="space-y-2 text-[13px] leading-[1.6] text-[#45454A] dark:text-[#B4B4BA]">
                      <p>
                        Lagos courier dispatch takes 1–2 business days. Abuja, Port Harcourt, and
                        nationwide air deliveries take 2–5 business days. International DHL Express
                        ships globally in 4–7 business days.
                      </p>
                      <p>
                        Unworn pieces with original tags may be exchanged for another size or colour
                        within 14 days at our Victoria Island studio or by courier.
                      </p>
                    </div>
                  ),
                },
              ].map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : acc.id)}
                      aria-expanded={isOpen}
                      className="w-full py-4 flex items-center justify-between text-left text-[14px] font-medium text-[#0B0B0C] dark:text-[#F4F4F1] cursor-pointer"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && <div className="pb-5">{acc.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Complete the fit pairings */}
        {pairings.length > 0 && (
          <div className="mt-20 pt-12 border-t border-[#E0E0DC] dark:border-[#222226]">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em]">
                Complete the fit
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-[13px] font-medium text-[#5A5A5E] dark:text-[#A1A1A6] hover:text-[#0B0B0C] dark:hover:text-white cursor-pointer"
              >
                View all pieces →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
              {pairings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenProduct(item)}
                  className="group text-left cursor-pointer flex flex-col"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#E7E8E3] dark:bg-[#19191C]">
                    <ProductMedia
                      product={item}
                      colorway={item.colorways[0]}
                      finish={item.defaultFinish}
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="pt-3 flex items-baseline justify-between gap-2">
                    <span className="font-display font-semibold text-[15px] text-[#0B0B0C] dark:text-[#F4F4F1]">
                      {item.name}
                    </span>
                    <span className="font-mono text-[13px] tabular-nums text-[#5A5A5E] dark:text-[#A1A1A6]">
                      {formatMoney(item.priceNgn, currency)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky bottom buy bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#F7F7F5]/95 dark:bg-[#0B0B0C]/95 backdrop-blur-md border-t border-[#DCDCD7] dark:border-[#242429] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold truncate">{product.name}</p>
          <p className="font-mono text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] tabular-nums truncate">
            {formatMoney(unitPriceNgn, currency)} · {FINISH_LABELS[finish]} · {activeColorway.name} ·{' '}
            {selectedSize}
          </p>
        </div>
        <button
          type="button"
          disabled={isOut}
          onClick={handleAdd}
          className="h-11 px-5 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
        >
          {isOut ? 'Sold out' : addedFeedback ? 'Added' : 'Add to bag'}
        </button>
      </div>

      {/* Image zoom lightbox (includes live brand logo / colourway preview!) */}
      {zoomOpen && activeSlide !== 'spec' && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photograph"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-5 right-5 w-10 h-10 bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl aspect-[3/4] max-h-[88vh] overflow-hidden bg-[#E7E8E3]"
          >
            <ProductMedia
              product={product}
              colorway={activeColorway}
              finish={finish}
              variant={activeSlide}
            />
          </div>
        </div>
      )}
    </section>
  );
}
