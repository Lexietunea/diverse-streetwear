import { useMemo, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Plus } from 'lucide-react';
import {
  CURRENCIES,
  FINISH_LABELS,
  formatMoney,
  getUnitPriceNgn,
  type CurrencyCode,
  type DesignFinish,
  type Product,
  type ProductCategory,
  type SizeCode,
} from '../data/catalog';
import { ProductMedia } from './ProductMedia';

type FilterCategory = 'All' | ProductCategory;
type FinishFilter = 'all' | 'branded' | 'plain';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'gsm-desc';

interface CollectionSectionProps {
  products: Product[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  savedIds: string[];
  onToggleSave: (productId: string) => void;
  onOpenProduct: (product: Product, colorwayId?: string, finish?: DesignFinish) => void;
  onQuickAdd: (product: Product, colorwayId: string, size: SizeCode, finish: DesignFinish) => void;
}

const CATEGORIES: FilterCategory[] = ['All', 'Tops', 'Outerwear', 'Bottoms', 'Bags', 'Headwear'];

export function CollectionSection({
  products,
  currency,
  onChangeCurrency,
  savedIds,
  onToggleSave,
  onOpenProduct,
  onQuickAdd,
}: CollectionSectionProps) {
  const [category, setCategory] = useState<FilterCategory>('All');
  const [finishFilter, setFinishFilter] = useState<FinishFilter>('all');
  const [sort, setSort] = useState<SortOption>('featured');
  const [selectedColorways, setSelectedColorways] = useState<Record<string, string>>({});
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, DesignFinish>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, SizeCode>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const visibleProducts = useMemo(() => {
    const byCategory =
      category === 'All' ? products : products.filter((p) => p.category === category);

    const byFinish =
      finishFilter === 'all'
        ? byCategory
        : finishFilter === 'plain'
        ? byCategory.filter((p) => p.defaultFinish === 'plain')
        : byCategory.filter((p) => p.defaultFinish !== 'plain');

    const list = [...byFinish];
    if (sort === 'price-asc') list.sort((a, b) => a.priceNgn - b.priceNgn);
    else if (sort === 'price-desc') list.sort((a, b) => b.priceNgn - a.priceNgn);
    else if (sort === 'gsm-desc') list.sort((a, b) => b.gsm - a.gsm);
    else list.sort((a, b) => a.featuredRank - b.featuredRank);
    return list;
  }, [products, category, finishFilter, sort]);

  const handleAddCard = (
    product: Product,
    colorwayId: string,
    size: SizeCode,
    finish: DesignFinish
  ) => {
    const stockCount = product.stock[size] ?? 0;
    if (stockCount <= 0) return;
    onQuickAdd(product, colorwayId, size, finish);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1150);
  };

  const countForCategory = (cat: FilterCategory) => {
    const pool = cat === 'All' ? products : products.filter((p) => p.category === cat);
    if (finishFilter === 'plain') return pool.filter((p) => p.defaultFinish === 'plain').length;
    if (finishFilter === 'branded') return pool.filter((p) => p.defaultFinish !== 'plain').length;
    return pool.length;
  };

  return (
    <section id="drop" className="w-full py-16 sm:py-24 lg:py-28">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Editorial intro row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end pb-10 border-b border-[#E0E0DC] dark:border-[#222226]">
          <div className="lg:col-span-6">
            <p className="text-[13px] font-medium text-[#5A5A5E] dark:text-[#9A9AA0] mb-2.5">
              Drop 01 · Branded & Plain Blanks
            </p>
            <h2 className="font-display font-extrabold text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] tracking-[-0.03em] text-[#0B0B0C] dark:text-[#F4F4F1]">
              The Essentials Collection
            </h2>
          </div>
          <div className="lg:col-span-6 lg:flex lg:flex-col lg:items-end">
            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#525257] dark:text-[#A1A1A6] max-w-[50ch] lg:text-right">
              Heavyweight hoodies, tees, utility trousers, studio bags, caps, and ribbed knit
              headwarmers. Pick your finish (Logo, Graphic, or Plain), colour, and size directly on
              any piece.
            </p>
          </div>
        </div>

        {/* Category filter tabs + Branded/Plain switch + Sort/Currency */}
        <div
          id="shop"
          className="scroll-mt-24 flex flex-col gap-4 py-6 border-b border-[#EAEAE5] dark:border-[#1D1D21]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
              role="tablist"
              aria-label="Filter collection by category"
            >
              {CATEGORIES.map((cat) => {
                const count = countForCategory(cat);
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                        : 'text-[#525257] dark:text-[#A1A1A6] hover:text-[#0B0B0C] dark:hover:text-[#F4F4F1] hover:bg-black/5 dark:hover:bg-white/6'
                    }`}
                  >
                    {cat === 'Headwear' ? 'Headwarmers & Caps' : cat}
                    <span
                      className={`ml-1.5 font-mono text-[11px] tabular-nums ${
                        isActive ? 'opacity-70' : 'opacity-50'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[13px] shrink-0">
              {/* Branded vs Plain edition filter */}
              <div
                className="inline-flex items-center border border-[#DCDCD7] dark:border-[#28282D] bg-white dark:bg-[#141416]"
                role="group"
                aria-label="Filter by branded or plain edition"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'branded', label: 'Branded' },
                    { id: 'plain', label: 'Plain' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={finishFilter === opt.id}
                    onClick={() => setFinishFilter(opt.id)}
                    className={`h-9 px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      finishFilter === opt.id
                        ? 'bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                        : 'text-[#5A5A5E] dark:text-[#A1A1A6] hover:text-[#0B0B0C] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 text-[#5A5A5E] dark:text-[#9A9AA0]">
                <span className="sr-only">Currency</span>
                <select
                  aria-label="Select display currency"
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                  className="h-9 px-2.5 bg-white dark:bg-[#141416] text-[#0B0B0C] dark:text-[#F4F4F1] border border-[#DCDCD7] dark:border-[#28282D] font-mono text-[12px] cursor-pointer"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <option key={code} value={code}>
                      {CURRENCIES[code].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 text-[#5A5A5E] dark:text-[#9A9AA0]">
                <span className="sr-only">Sort products</span>
                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="h-9 px-2.5 bg-white dark:bg-[#141416] text-[#0B0B0C] dark:text-[#F4F4F1] border border-[#DCDCD7] dark:border-[#28282D] text-[12px] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to high</option>
                  <option value="price-desc">Price: High to low</option>
                  <option value="gsm-desc">Weight: Heaviest first</option>
                </select>
              </label>
            </div>
          </div>

          {finishFilter === 'plain' && (
            <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
              Showing dedicated unbranded blanks. Every other piece in the store can also be switched
              to <span className="font-medium text-[#0B0B0C] dark:text-[#F4F4F1]">Plain</span> using
              its card finish selector.
            </p>
          )}
        </div>

        {/* Empty filter helper */}
        {visibleProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-lg font-bold">
              No dedicated {finishFilter} pieces in {category}
            </p>
            <p className="text-[14px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-1">
              Every {category.toLowerCase()} piece supports switching to Plain directly on the card.
            </p>
            <button
              type="button"
              onClick={() => setFinishFilter('all')}
              className="mt-4 h-10 px-5 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-semibold cursor-pointer"
            >
              Show all {category}
            </button>
          </div>
        ) : (
          /* Uniform 3-column Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-12 mt-8">
            {visibleProducts.map((product) => {
              const activeColorwayId = selectedColorways[product.id] ?? product.colorways[0].id;
              const activeColorway =
                product.colorways.find((c) => c.id === activeColorwayId) ?? product.colorways[0];

              const activeFinish = selectedFinishes[product.id] ?? product.defaultFinish;
              const defaultSize =
                product.sizes.find((s) => (product.stock[s] ?? 0) > 0) ?? product.sizes[0];
              const activeSize = selectedSizes[product.id] ?? defaultSize;
              const activeSizeStock = product.stock[activeSize] ?? 0;

              const unitPriceNgn = getUnitPriceNgn(product, activeFinish);
              const isSaved = savedIds.includes(product.id);
              const isJustAdded = justAddedId === product.id;
              const totalStock = Object.values(product.stock).reduce((sum, n) => sum + (n ?? 0), 0);

              return (
                <article key={product.id} className="group flex flex-col">
                  {/* Uniform 3:4 studio photograph with live colour & brand logo finish */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E7E8E3] dark:bg-[#19191C]">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product, activeColorway.id, activeFinish)}
                      aria-label={`View ${product.name} in ${activeColorway.name} (${FINISH_LABELS[activeFinish]})`}
                      className="block w-full h-full cursor-pointer text-left"
                    >
                      <ProductMedia
                        product={product}
                        colorway={activeColorway}
                        finish={activeFinish}
                        variant="studio"
                        imgClassName="group-hover:scale-[1.03]"
                      />
                    </button>

                    {/* Subtle top unboxed marker & bookmark button */}
                    <div className="pointer-events-none absolute top-3.5 left-4 right-3.5 flex items-center justify-between">
                      <span
                        className={`text-[11px] font-mono tracking-[0.04em] ${
                          totalStock <= 11 && product.tag === 'Low stock'
                            ? 'text-[#A63220]'
                            : 'text-[#3A3A3D]'
                        }`}
                      >
                        {activeFinish === 'plain'
                          ? 'Plain · No logo'
                          : activeFinish === 'graphic'
                          ? 'Graphic print'
                          : product.tag ?? 'Embroidered'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSave(product.id)}
                        aria-label={
                          isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`
                        }
                        aria-pressed={isSaved}
                        className={`pointer-events-auto w-9 h-9 inline-flex items-center justify-center transition-all cursor-pointer ${
                          isSaved
                            ? 'text-[#0B0B0C] opacity-100'
                            : 'text-[#3A3A3D] opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#0B0B0C]'
                        }`}
                      >
                        <Bookmark
                          className="w-[17px] h-[17px]"
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Clean uniform card metadata & live customizers */}
                  <div className="pt-4 flex flex-col gap-2 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{product.gsm} GSM</span>
                      </div>

                      {/* Inline Logo / Graphic / Plain finish switcher */}
                      <div
                        className="inline-flex items-center gap-1 shrink-0"
                        role="group"
                        aria-label={`Design finish for ${product.name}`}
                      >
                        {product.availableFinishes.map((fin) => {
                          const selected = fin === activeFinish;
                          return (
                            <button
                              key={fin}
                              type="button"
                              aria-pressed={selected}
                              onClick={() =>
                                setSelectedFinishes((prev) => ({ ...prev, [product.id]: fin }))
                              }
                              className={`px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                                  : 'text-[#5A5A5E] dark:text-[#9A9AA0] hover:text-[#0B0B0C] dark:hover:text-white border border-[#DCDCD7] dark:border-[#2A2A30]'
                              }`}
                            >
                              {FINISH_LABELS[fin]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product, activeColorway.id, activeFinish)}
                        className="text-left font-display text-[17px] font-semibold tracking-[-0.015em] text-[#0B0B0C] dark:text-[#F4F4F1] hover:opacity-70 transition-opacity cursor-pointer inline-flex items-center gap-1 min-w-0"
                      >
                        <span className="truncate">{product.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-0 -translate-x-0.5 group-hover:opacity-60 group-hover:translate-x-0 transition-all" />
                      </button>
                      <span className="font-mono text-[14px] font-medium tabular-nums text-[#0B0B0C] dark:text-[#F4F4F1] whitespace-nowrap shrink-0">
                        {formatMoney(unitPriceNgn, currency)}
                      </span>
                    </div>

                    {/* Colourway swatches */}
                    <div className="pt-0.5 flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-1.5 flex-wrap"
                        role="group"
                        aria-label={`Colours for ${product.name}`}
                      >
                        {product.colorways.map((cw) => {
                          const selected = cw.id === activeColorway.id;
                          return (
                            <button
                              key={cw.id}
                              type="button"
                              onClick={() =>
                                setSelectedColorways((prev) => ({ ...prev, [product.id]: cw.id }))
                              }
                              aria-label={`${product.name} in ${cw.name}`}
                              aria-pressed={selected}
                              title={cw.name}
                              className={`w-5 h-5 rounded-full p-[2px] transition-transform cursor-pointer ${
                                selected
                                  ? 'ring-1 ring-[#0B0B0C] dark:ring-[#F4F4F1] ring-offset-2 ring-offset-[#F7F7F5] dark:ring-offset-[#0B0B0C]'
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
                      <span className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] truncate">
                        {activeColorway.name}
                      </span>
                    </div>

                    {/* Direct Size Selector + Add button (always reachable on desktop & mobile) */}
                    <div className="mt-auto pt-3 border-t border-[#E6E6E2] dark:border-[#1E1E22] flex items-center gap-2">
                      <div
                        className="flex-1 flex items-center gap-0.5 overflow-x-auto"
                        role="group"
                        aria-label={`Choose size for ${product.name}`}
                      >
                        {product.sizes.map((sz) => {
                          const qty = product.stock[sz] ?? 0;
                          const out = qty <= 0;
                          const selected = sz === activeSize;
                          return (
                            <button
                              key={sz}
                              type="button"
                              disabled={out}
                              onClick={() =>
                                setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                              }
                              className={`min-w-[30px] flex-1 h-8 px-1.5 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors ${
                                out
                                  ? 'text-[#A1A1A6] dark:text-[#505056] line-through cursor-not-allowed opacity-55'
                                  : selected
                                  ? 'border border-[#0B0B0C] dark:border-[#F4F4F1] text-[#0B0B0C] dark:text-[#F4F4F1] font-medium bg-white dark:bg-[#17171A] cursor-pointer'
                                  : 'text-[#5A5A5E] dark:text-[#9A9AA0] hover:text-[#0B0B0C] dark:hover:text-white border border-transparent hover:border-[#D4D4CE] dark:hover:border-[#2C2C32] cursor-pointer'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={activeSizeStock <= 0}
                        onClick={() =>
                          handleAddCard(product, activeColorway.id, activeSize, activeFinish)
                        }
                        aria-label={`Add ${product.name} (${activeColorway.name}, ${FINISH_LABELS[activeFinish]}, ${activeSize}) to bag`}
                        className="h-8 px-3 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[12px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:opacity-88 active:scale-[0.98] disabled:opacity-40 transition-all cursor-pointer"
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
