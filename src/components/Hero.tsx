import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface HeroProps {
  onShopClick: () => void;
  onLookbookClick: () => void;
  onOpenProductSlug: (slug: string) => void;
}

const SLIDE_DURATION_MS = 6500;

export function Hero({ onShopClick, onLookbookClick, onOpenProductSlug }: HeroProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setActive((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActive((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, nextSlide]);

  const current = HERO_SLIDES[active];

  const handlePrimaryCta = () => {
    if (current.ctaAction === 'pdp' && current.targetSlug) {
      onOpenProductSlug(current.targetSlug);
    } else if (current.ctaAction === 'lookbook') {
      onLookbookClick();
    } else {
      onShopClick();
    }
  };

  return (
    <section
      id="top"
      aria-label="Featured campaign"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (delta < -45) nextSlide();
        if (delta > 45) prevSlide();
        touchStartX.current = null;
      }}
      className="relative w-full min-h-[560px] h-[calc(100svh-96px)] max-h-[820px] bg-[#141416] text-[#F4F4F1] overflow-hidden"
    >
      {/* Background slides — crossfade using compositor-only opacity & transform */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === active;
        const isFailed = failedSlides[slide.id];
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {isFailed ? (
              <div className="w-full h-full bg-gradient-to-br from-[#232426] via-[#17171A] to-[#0D0D0F]" />
            ) : (
              <img
                src={slide.image}
                alt={slide.caption}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding={idx === 0 ? 'sync' : 'async'}
                referrerPolicy="no-referrer"
                onError={() => setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))}
                className={`w-full h-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  slide.imagePosition
                } ${isActive ? 'scale-100' : 'scale-[1.03]'}`}
              />
            )}
          </div>
        );
      })}

      {/* Measured contrast scrim ensuring >4.5:1 legibility across left copy & bottom controls */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/78 via-black/48 to-black/15 md:via-black/38 md:to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/68 via-transparent to-black/22 z-10"
      />

      {/* Main editorial overlay */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-between py-8 sm:py-12">
        {/* Top quiet index mark */}
        <div className="flex items-center justify-between text-[12px] font-mono text-white/75">
          <div className="inline-flex items-center gap-2.5">
            <BrandMark className="w-3.5 h-6 text-white/90" />
            <span>diverse</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>Lagos / Worldwide</span>
          </div>
          <span className="hidden sm:inline text-white/70 truncate max-w-md">{current.caption}</span>
        </div>

        {/* Center-left hero focal anchor */}
        <div className="max-w-xl my-auto py-6">
          <p className="text-[13px] font-medium text-white/80 tracking-[0.02em] mb-3.5">
            {current.eyebrow}
          </p>
          <h1
            key={current.id}
            className="font-display font-extrabold text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[0.96] tracking-[-0.035em] text-white"
          >
            {current.headline.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-white/84 max-w-[46ch]">
            {current.emphasisWord ? (
              <>
                <strong className="font-semibold text-white">{current.emphasisWord}</strong>
                {current.copy.slice(current.emphasisWord.length)}
              </>
            ) : (
              current.copy
            )}
          </p>

          <div className="mt-8 flex items-center gap-4">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="group h-12 px-6 inline-flex items-center gap-3 bg-[#F4F4F1] text-[#0B0B0C] text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0 hover:bg-white active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Bottom slide pager & playback controls */}
        <div className="flex items-end justify-between gap-4 border-t border-white/18 pt-4">
          <div className="flex items-center gap-6" role="tablist" aria-label="Campaign slides">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setActive(idx)}
                  className={`group flex flex-col items-start gap-2 cursor-pointer transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                  }`}
                >
                  <span className="font-mono text-[12px] tabular-nums tracking-wider text-white">
                    {slide.number}
                  </span>
                  <span
                    className={`block h-[2px] transition-all duration-300 ${
                      isActive ? 'w-12 bg-white' : 'w-6 bg-white/40 group-hover:bg-white/70'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
              className="w-9 h-9 inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="w-9 h-9 inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="w-9 h-9 inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
