import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  FINISH_LABELS,
  PRODUCTS,
  type CurrencyCode,
  type DesignFinish,
  type Product,
  type SizeCode,
} from './data/catalog';
import type { CartItem, CustomerDetails, OrderRecord, ToastMessage } from './types/store';
import { AccountDrawer } from './components/AccountDrawer';
import { CartDrawer } from './components/CartDrawer';
import { CollectionSection } from './components/CollectionSection';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LookbookSection } from './components/LookbookSection';
import { NewsletterFooter } from './components/NewsletterFooter';
import { ProductDetailView } from './components/ProductDetailView';
import { SearchModal } from './components/SearchModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { StorySection } from './components/StorySection';

const STORAGE_KEYS = {
  cart: 'diverse_cart_v1',
  saved: 'diverse_saved_v1',
  orders: 'diverse_orders_v1',
  customer: 'diverse_customer_v1',
  currency: 'diverse_currency_v1',
  theme: 'diverse_theme',
};

const EMPTY_CUSTOMER: CustomerDetails = {
  name: '',
  phone: '',
  email: '',
  address: '',
  note: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>(STORAGE_KEYS.currency, 'NGN')
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(STORAGE_KEYS.cart, []));
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.saved, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>(() =>
    readStorage<CustomerDetails>(STORAGE_KEYS.customer, EMPTY_CUSTOMER)
  );

  // Active PDP routing synced cleanly with URL hash (#product/<slug>)
  const [activeProductState, setActiveProductState] = useState<{
    slug: string;
    colorwayId?: string;
    finish?: DesignFinish;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    const match = window.location.hash.match(/^#product\/([a-z0-9-]+)$/i);
    return match ? { slug: match[1] } : null;
  });

  // Drawers & modals
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<'saved' | 'orders' | 'address'>('saved');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] = useState<'tops' | 'bottoms'>('tops');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
    } catch {}
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customer, JSON.stringify(customerDetails));
    } catch {}
  }, [customerDetails]);

  // Listen to browser back/forward for product hash routes
  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#product\/([a-z0-9-]+)$/i);
      if (match) {
        setActiveProductState({ slug: match[1] });
      } else {
        setActiveProductState(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global keyboard shortcut: Cmd/Ctrl + K or '/' opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (
        e.key === '/' &&
        !searchOpen &&
        !bagOpen &&
        !accountOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, bagOpen, accountOpen]);

  const showToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ ...next, id: String(Date.now()) });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const activeProduct = useMemo(() => {
    if (!activeProductState) return null;
    return PRODUCTS.find((p) => p.slug === activeProductState.slug) ?? null;
  }, [activeProductState]);

  const handleOpenProduct = useCallback(
    (product: Product, colorwayId?: string, finish?: DesignFinish) => {
      setActiveProductState({ slug: product.slug, colorwayId, finish });
      try {
        window.history.pushState(null, '', `#product/${product.slug}`);
      } catch {
        window.location.hash = `product/${product.slug}`;
      }
    },
    []
  );

  const handleOpenProductSlug = useCallback(
    (slug: string) => {
      const found = PRODUCTS.find((p) => p.slug === slug);
      if (found) handleOpenProduct(found);
    },
    [handleOpenProduct]
  );

  const handleNavigateHome = useCallback((sectionId?: string) => {
    const wasOnPdp = Boolean(window.location.hash.startsWith('#product/'));
    setActiveProductState(null);
    try {
      window.history.pushState(null, '', sectionId && sectionId !== 'top' ? `#${sectionId}` : '#top');
    } catch {
      window.location.hash = sectionId || 'top';
    }
    const scrollTarget = () => {
      if (!sectionId || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (wasOnPdp) {
      window.requestAnimationFrame(() => window.setTimeout(scrollTarget, 40));
    } else {
      scrollTarget();
    }
  }, []);

  const handleAddToBag = useCallback(
    (product: Product, colorwayId: string, size: SizeCode, finish?: DesignFinish) => {
      const maxStock = product.stock[size] ?? 0;
      if (maxStock <= 0) return;

      const colorway =
        product.colorways.find((c) => c.id === colorwayId) ?? product.colorways[0];
      const resolvedFinish =
        finish && product.availableFinishes.includes(finish) ? finish : product.defaultFinish;
      const key = `${product.id}__${colorway.id}__${resolvedFinish}__${size}`;

      setCart((prev) => {
        const existing = prev.find((it) => it.key === key);
        if (existing) {
          const nextQty = Math.min(maxStock, existing.quantity + 1);
          return prev.map((it) => (it.key === key ? { ...it, quantity: nextQty } : it));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            colorwayId: colorway.id,
            finish: resolvedFinish,
            size,
            quantity: 1,
          },
        ];
      });

      showToast({
        message: `Added ${product.name}`,
        detail: `${FINISH_LABELS[resolvedFinish]} · ${colorway.name} · Size ${size}`,
        actionLabel: 'View bag',
        onAction: () => {
          setToast(null);
          setBagOpen(true);
        },
      });
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCart((prev) => {
      const item = prev.find((i) => i.key === key);
      if (!item) return prev;
      const product = PRODUCTS.find((p) => p.id === item.productId);
      const maxStock = product?.stock[item.size] ?? 10;
      const nextQty = item.quantity + delta;
      if (nextQty <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(maxStock, nextQty) } : i));
    });
  }, []);

  const handleChangeSize = useCallback((key: string, nextSize: SizeCode) => {
    setCart((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target || target.size === nextSize) return prev;
      const product = PRODUCTS.find((p) => p.id === target.productId);
      const maxStock = product?.stock[nextSize] ?? 0;
      if (maxStock <= 0) return prev;

      const resolvedFinish = target.finish ?? product?.defaultFinish ?? 'logo';
      const nextKey = `${target.productId}__${target.colorwayId}__${resolvedFinish}__${nextSize}`;
      const existingMerge = prev.find((i) => i.key === nextKey);
      if (existingMerge) {
        return prev
          .filter((i) => i.key !== key)
          .map((i) =>
            i.key === nextKey
              ? { ...i, quantity: Math.min(maxStock, i.quantity + target.quantity) }
              : i
          );
      }
      return prev.map((i) =>
        i.key === key
          ? { ...i, key: nextKey, size: nextSize, quantity: Math.min(maxStock, i.quantity) }
          : i
      );
    });
  }, []);

  const handleRemoveItem = useCallback(
    (key: string) => {
      let removed: CartItem | undefined;
      setCart((prev) => {
        removed = prev.find((i) => i.key === key);
        return prev.filter((i) => i.key !== key);
      });
      if (removed) {
        const snapshot = removed;
        const prod = PRODUCTS.find((p) => p.id === snapshot.productId);
        showToast({
          message: `Removed ${prod?.name ?? 'item'}`,
          detail: `Size ${snapshot.size}`,
          actionLabel: 'Undo',
          onAction: () => {
            setCart((curr) =>
              curr.some((i) => i.key === snapshot.key) ? curr : [...curr, snapshot]
            );
            setToast(null);
          },
        });
      }
    },
    [showToast]
  );

  const handleToggleSave = useCallback(
    (productId: string) => {
      const prod = PRODUCTS.find((p) => p.id === productId);
      setSavedIds((prev) => {
        const exists = prev.includes(productId);
        showToast({
          message: exists
            ? `Removed ${prod?.name ?? 'piece'} from saved`
            : `Saved ${prod?.name ?? 'piece'}`,
          actionLabel: exists ? undefined : 'View saved',
          onAction: exists
            ? undefined
            : () => {
                setToast(null);
                setAccountTab('saved');
                setAccountOpen(true);
              },
        });
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const handleOrderCreated = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const bagCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#0B0B0C] dark:bg-[#0B0B0C] dark:text-[#F4F4F1] transition-colors duration-200">
      <Header
        bagCount={bagCount}
        savedCount={savedIds.length}
        orderCount={orders.length}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={(tab = 'saved') => {
          setAccountTab(tab);
          setAccountOpen(true);
        }}
        onOpenBag={() => setBagOpen(true)}
        onNavigateHome={handleNavigateHome}
        isOnPdp={Boolean(activeProduct)}
      />

      <main className="flex-1">
        {activeProduct ? (
          <ProductDetailView
            product={activeProduct}
            initialColorwayId={activeProductState?.colorwayId}
            initialFinish={activeProductState?.finish}
            allProducts={PRODUCTS}
            currency={currency}
            isSaved={savedIds.includes(activeProduct.id)}
            onToggleSave={handleToggleSave}
            onBack={() => handleNavigateHome('shop')}
            onAddToBag={handleAddToBag}
            onOpenProduct={handleOpenProduct}
            onOpenSizeGuide={(tab) => {
              setSizeGuideTab(tab);
              setSizeGuideOpen(true);
            }}
          />
        ) : (
          <>
            <Hero
              onShopClick={() => handleNavigateHome('shop')}
              onLookbookClick={() => handleNavigateHome('look')}
              onOpenProductSlug={handleOpenProductSlug}
            />

            <CollectionSection
              products={PRODUCTS}
              currency={currency}
              onChangeCurrency={setCurrency}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onOpenProduct={handleOpenProduct}
              onQuickAdd={handleAddToBag}
            />

            <StorySection
              onOpenSizeGuide={() => {
                setSizeGuideTab('tops');
                setSizeGuideOpen(true);
              }}
              onExploreHoodie={() => handleOpenProductSlug('core-boxy-hoodie')}
            />

            <LookbookSection
              products={PRODUCTS}
              currency={currency}
              onAddToBag={handleAddToBag}
              onOpenProduct={handleOpenProduct}
            />
          </>
        )}
      </main>

      <NewsletterFooter
        currency={currency}
        onChangeCurrency={setCurrency}
        onNavigateHome={handleNavigateHome}
        onOpenSizeGuide={() => {
          setSizeGuideTab('tops');
          setSizeGuideOpen(true);
        }}
        onOpenOrders={() => {
          setAccountTab('orders');
          setAccountOpen(true);
        }}
      />

      {/* Drawers & Modals */}
      <CartDrawer
        open={bagOpen}
        items={cart}
        products={PRODUCTS}
        currency={currency}
        savedDetails={customerDetails}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onChangeSize={handleChangeSize}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCart([])}
        onSaveCustomerDetails={setCustomerDetails}
        onOrderCreated={handleOrderCreated}
        onOpenProduct={handleOpenProduct}
      />

      <AccountDrawer
        open={accountOpen}
        initialTab={accountTab}
        products={PRODUCTS}
        savedIds={savedIds}
        orders={orders}
        customerDetails={customerDetails}
        currency={currency}
        onClose={() => setAccountOpen(false)}
        onToggleSave={handleToggleSave}
        onOpenProduct={handleOpenProduct}
        onQuickAdd={handleAddToBag}
        onSaveCustomerDetails={setCustomerDetails}
      />

      <SearchModal
        open={searchOpen}
        products={PRODUCTS}
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={handleOpenProduct}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        initialTab={sizeGuideTab}
        onClose={() => setSizeGuideOpen(false)}
      />

      {/* Subtle bottom-left feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-4 right-4 sm:left-6 sm:right-auto sm:min-w-[300px] sm:max-w-[380px] z-50 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] border border-white/10 dark:border-black/10 px-4 py-3 shadow-xl flex items-center justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-[13px] font-medium truncate">{toast.message}</p>
            {toast.detail && (
              <p className="text-[11px] font-mono opacity-70 truncate mt-0.5">{toast.detail}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="text-[12px] font-semibold underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 cursor-pointer p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
