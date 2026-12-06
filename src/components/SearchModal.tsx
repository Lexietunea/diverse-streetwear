import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatMoney, type CurrencyCode, type Product } from '../data/catalog';
import { ProductMedia } from './ProductMedia';

interface SearchModalProps {
  open: boolean;
  products: Product[];
  currency: CurrencyCode;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const QUICK_TERMS = ['Headwarmer', 'Plain', 'Hoodie', 'Bag', 'Tee', 'Graphic', 'Cap'];

export function SearchModal({
  open,
  products,
  currency,
  onClose,
  onSelectProduct,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const haystack = [
        p.name,
        p.subtitle,
        p.category,
        p.collection,
        p.sku,
        `${p.gsm} gsm`,
        p.description,
        p.placement,
        ...p.availableFinishes,
        ...p.colorways.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Search store"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#F7F7F5] dark:bg-[#111113] text-[#0B0B0C] dark:text-[#F4F4F1] border border-[#DCDCD7] dark:border-[#26262B] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 h-15 border-b border-[#E0E0DC] dark:border-[#222226]">
          <Search className="w-4.5 h-4.5 text-[#5A5A5E] dark:text-[#9A9AA0] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hoodies, plain blanks, bags, headwarmers, or colours..."
            className="flex-1 min-w-0 bg-transparent text-[15px] placeholder:text-[#7A7A80] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[12px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0] hover:text-[#0B0B0C] dark:hover:text-white cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-9 h-9 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#9A9AA0] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Quick suggestions */}
        <div className="px-5 py-3 border-b border-[#E6E6E2] dark:border-[#1E1E22] flex items-center gap-2 overflow-x-auto text-[12px]">
          <span className="text-[#5A5A5E] dark:text-[#9A9AA0] shrink-0">Popular:</span>
          {QUICK_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 text-[#0B0B0C] dark:text-[#F4F4F1] bg-black/5 dark:bg-white/8 hover:bg-[#0B0B0C] hover:text-white dark:hover:bg-[#F4F4F1] dark:hover:text-[#0B0B0C] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results list */}
        <div className="max-h-[60vh] overflow-y-auto drawer-scroll divide-y divide-[#E6E6E2] dark:divide-[#1E1E22]">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="font-display font-semibold text-[16px]">No pieces match "{query}"</p>
              <p className="text-[13px] text-[#5A5A5E] dark:text-[#9A9AA0] mt-1">
                Try searching for Hoodie, Plain, Tee, Trouser, Bag, Headwarmer, or Cap.
              </p>
            </div>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onSelectProduct(product);
                  onClose();
                }}
                className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors cursor-pointer group"
              >
                <div className="w-13 h-[68px] shrink-0 bg-[#E7E8E3] overflow-hidden">
                  <ProductMedia
                    product={product}
                    colorway={product.colorways[0]}
                    finish={product.defaultFinish}
                    compact
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0]">
                    {product.category} · {product.gsm} GSM · {product.sku}
                  </p>
                  <p className="font-display font-semibold text-[15px] truncate mt-0.5">
                    {product.name}
                  </p>
                  <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] truncate">
                    {product.colorways.map((c) => c.name).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-[13px] tabular-nums">
                    {formatMoney(product.priceNgn, currency)}
                  </span>
                  <ArrowRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-[#E6E6E2] dark:border-[#1E1E22] flex items-center justify-between text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0]">
          <span>{results.length} {results.length === 1 ? 'piece' : 'pieces'}</span>
          <span>⌘K to search · Esc to close</span>
        </div>
      </div>
    </div>
  );
}
