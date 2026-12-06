import { useEffect, useState } from 'react';
import { Bookmark, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  bagCount: number;
  savedCount: number;
  orderCount: number;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenAccount: (tab?: 'saved' | 'orders' | 'address') => void;
  onOpenBag: () => void;
  onNavigateHome: (sectionId?: string) => void;
  isOnPdp: boolean;
}

const ANNOUNCEMENTS = [
  'Different by nature',
  'The Essentials Collection — out now',
  'Free Nigeria delivery over ₦150,000',
  'Heavyweight fabrics, quiet branding',
  'Use code FIRST10 for 10% off your first drop',
  'Made for the ones who move different',
];

export function Header({
  bagCount,
  savedCount,
  orderCount,
  darkMode,
  onToggleTheme,
  onOpenSearch,
  onOpenAccount,
  onOpenBag,
  onNavigateHome,
  isOnPdp,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const navItems = [
    { label: 'Shop', target: 'shop' },
    { label: 'New Drop', target: 'drop' },
    { label: 'Lookbook', target: 'look' },
    { label: 'About', target: 'story' },
  ];

  const handleNavClick = (target: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(target);
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Slim dismissible top marquee banner (32px height, adheres to mobile sticky cap) */}
      {bannerVisible && (
        <div className="relative h-8 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#161619] dark:text-[#E8E8E4] border-b border-white/10 overflow-hidden marquee-wrap flex items-center">
          <div className="animate-marquee flex items-center text-[11px] font-medium tracking-[0.04em] pr-10">
            {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((text, idx) => (
              <span key={idx} className="inline-flex items-center whitespace-nowrap">
                <span className="px-5">{text}</span>
                <span className="opacity-35" aria-hidden="true">·</span>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-0 top-0 bottom-0 w-9 flex items-center justify-center bg-gradient-to-l from-[#0B0B0C] via-[#0B0B0C] dark:from-[#161619] dark:via-[#161619] to-transparent text-[#F4F4F1]/70 hover:text-[#F4F4F1] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-zone Top Navigation Bar */}
      <header
        className={`w-full transition-colors duration-200 border-b ${
          scrolled || isOnPdp
            ? 'bg-[#F7F7F5]/92 dark:bg-[#0B0B0C]/92 backdrop-blur-md border-[#E0E0DC] dark:border-[#222226]'
            : 'bg-[#F7F7F5] dark:bg-[#0B0B0C] border-[#E6E6E2] dark:border-[#1E1E22]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('top')}
            aria-label="diverse home"
            className="inline-flex items-center gap-2 font-display text-[20px] font-extrabold tracking-[-0.04em] text-[#0B0B0C] dark:text-[#F4F4F1] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            <BrandMark className="w-[15px] h-[26px]" />
            <span>diverse</span>
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#4A4A4F] dark:text-[#B2B2B8]"
          >
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleNavClick(item.target)}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#0B0B0C] dark:hover:text-[#F4F4F1] transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-current after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Essential storefront actions + single primary Bag button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              role="switch"
              aria-checked={darkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              className="w-10 h-10 inline-flex items-center justify-center text-[#3A3A3F] dark:text-[#C5C5CA] hover:text-[#0B0B0C] dark:hover:text-[#F4F4F1] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search store"
              title="Search (⌘K)"
              className="w-10 h-10 inline-flex items-center justify-center text-[#3A3A3F] dark:text-[#C5C5CA] hover:text-[#0B0B0C] dark:hover:text-[#F4F4F1] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Search className="w-[17px] h-[17px]" />
            </button>

            <button
              type="button"
              onClick={() => onOpenAccount(savedCount > 0 ? 'saved' : orderCount > 0 ? 'orders' : 'saved')}
              aria-label={`Saved pieces and orders${savedCount > 0 ? ` (${savedCount} saved)` : ''}`}
              title="Saved & Orders"
              className="relative w-10 h-10 inline-flex items-center justify-center text-[#3A3A3F] dark:text-[#C5C5CA] hover:text-[#0B0B0C] dark:hover:text-[#F4F4F1] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              <Bookmark className="w-[17px] h-[17px]" />
              {savedCount > 0 && (
                <span className="absolute top-1.5 right-1.5 font-mono text-[9px] font-medium leading-none tabular-nums text-[#0B0B0C] dark:text-[#F4F4F1]">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag (${bagCount} items)`}
              className="ml-1 h-10 px-3.5 sm:px-4 inline-flex items-center gap-2 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] text-[13px] font-medium whitespace-nowrap shrink-0 hover:opacity-88 active:scale-[0.98] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="font-mono text-[12px] tabular-nums">({bagCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 inline-flex items-center justify-center text-[#0B0B0C] dark:text-[#F4F4F1] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drop-down navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E0E0DC] dark:border-[#222226] bg-[#F7F7F5] dark:bg-[#0B0B0C] px-4 py-4">
            <nav className="flex flex-col divide-y divide-[#E6E6E2] dark:divide-[#1F1F23]" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  className="py-3.5 text-left font-display text-lg font-semibold text-[#0B0B0C] dark:text-[#F4F4F1] flex items-center justify-between cursor-pointer"
                >
                  <span>{item.label}</span>
                  <span className="text-sm text-[#5A5A5E] dark:text-[#9A9AA0]">→</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAccount('orders');
                }}
                className="py-3.5 text-left text-sm font-medium text-[#5A5A5E] dark:text-[#A1A1A6] flex items-center justify-between cursor-pointer"
              >
                <span>Order history & tracking</span>
                <span className="font-mono tabular-nums">{orderCount}</span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
