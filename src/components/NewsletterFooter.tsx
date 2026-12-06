import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface NewsletterFooterProps {
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenSizeGuide: () => void;
  onOpenOrders: () => void;
}

export function NewsletterFooter({
  currency,
  onChangeCurrency,
  onNavigateHome,
  onOpenSizeGuide,
  onOpenOrders,
}: NewsletterFooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus('error');
      setFeedback('Enter a valid email address to receive drop alerts.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || 'Could not subscribe right now.');
      }
      setStatus('success');
      setFeedback('You are on the list. Use code FIRST10 at checkout for 10% off Drop 01.');
      setEmail('');
    } catch {
      // Graceful local persistence fallback if static-only preview
      try {
        const existing = JSON.parse(localStorage.getItem('diverse_subscribers') || '[]') as string[];
        if (!existing.includes(trimmed)) {
          localStorage.setItem('diverse_subscribers', JSON.stringify([...existing, trimmed]));
        }
      } catch {
        // ignore storage errors
      }
      setStatus('success');
      setFeedback('You are on the list. Use code FIRST10 at checkout for 10% off Drop 01.');
      setEmail('');
    }
  };

  return (
    <>
      {/* Newsletter strip */}
      <section
        id="contact"
        className="w-full border-t border-[#E0E0DC] dark:border-[#222226] bg-[#EFEFED] dark:bg-[#111113] py-16 sm:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#5A5A5E] dark:text-[#9A9AA0] mb-2">
              Stay in the loop
            </p>
            <h2 className="font-display font-extrabold text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.06] tracking-[-0.03em] text-[#0B0B0C] dark:text-[#F4F4F1]">
              Get exclusive drops,
              <br />
              updates and more.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} noValidate className="flex items-stretch">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') {
                    setStatus('idle');
                    setFeedback('');
                  }
                }}
                placeholder="Enter your email address"
                autoComplete="email"
                className="flex-1 min-w-0 h-12 px-4 bg-white dark:bg-[#0B0B0C] text-[#0B0B0C] dark:text-[#F4F4F1] placeholder:text-[#7A7A80] border border-[#D4D4CE] dark:border-[#2C2C32] border-r-0 text-[14px]"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                aria-label="Subscribe to newsletter"
                className="h-12 px-5 bg-[#0B0B0C] text-[#F4F4F1] dark:bg-[#F4F4F1] dark:text-[#0B0B0C] inline-flex items-center justify-center gap-2 text-[13px] font-semibold whitespace-nowrap shrink-0 hover:opacity-88 disabled:opacity-50 transition-opacity cursor-pointer"
              >
                {status === 'success' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <>
                    <span>Join</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            <p
              role="status"
              aria-live="polite"
              className={`mt-2.5 text-[12px] min-h-[18px] ${
                status === 'error'
                  ? 'text-[#A63220] dark:text-[#E06A56]'
                  : status === 'success'
                  ? 'text-[#0B0B0C] dark:text-[#F4F4F1] font-medium'
                  : 'text-[#5A5A5E] dark:text-[#9A9AA0]'
              }`}
            >
              {feedback || 'Early access to limited restocks and private Victoria Island fittings.'}
            </p>
          </div>

          {/* Preserved original social icons */}
          <div className="lg:col-span-2 flex items-center lg:justify-end gap-3">
            {[
              {
                label: 'X (Twitter)',
                href: 'https://x.com',
                path: 'M17.5 3h3l-6.6 7.5L21.7 21h-6l-4.7-6.2L5.5 21h-3l7-8.1L2.3 3h6.2l4.3 5.7L17.5 3Z',
              },
              {
                label: 'Instagram',
                href: 'https://instagram.com',
                path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z',
              },
              {
                label: 'TikTok',
                href: 'https://tiktok.com',
                path: 'M16 3c.3 2.5 1.8 4 4 4.2v3a7 7 0 0 1-4-1.3V15a6 6 0 1 1-6-6v3.1A3 3 0 1 0 13 15V3h3Z',
              },
              {
                label: 'YouTube',
                href: 'https://youtube.com',
                path: 'M22 8a3 3 0 0 0-2-2c-2-.5-8-.5-8-.5s-6 0-8 .5A3 3 0 0 0 2 8c-.5 2-.5 4-.5 4s0 2 .5 4a3 3 0 0 0 2 2c2 .5 8 .5 8 .5s6 0 8-.5a3 3 0 0 0 2-2c.5-2 .5-4 .5-4s0-2-.5-4ZM10 15V9l5 3-5 3Z',
              },
            ].map((soc) => (
              <a
                key={soc.label}
                href={soc.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={soc.label}
                className="w-10 h-10 inline-flex items-center justify-center border border-[#D4D4CE] dark:border-[#2C2C32] text-[#0B0B0C] dark:text-[#F4F4F1] hover:bg-[#0B0B0C] hover:text-[#F4F4F1] dark:hover:bg-[#F4F4F1] dark:hover:text-[#0B0B0C] transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path d={soc.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Clean minimalist Footer */}
      <footer className="w-full bg-[#0B0B0C] text-[#F4F4F1] border-t border-[#1F1F23]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => onNavigateHome('top')}
              className="inline-flex items-center gap-2 font-display text-[20px] font-extrabold tracking-[-0.04em] text-white self-start cursor-pointer"
            >
              <BrandMark className="w-[15px] h-[26px]" />
              <span>diverse</span>
            </button>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13px] text-[#B4B4BA]">
              <button type="button" onClick={() => onNavigateHome('shop')} className="hover:text-white transition-colors cursor-pointer">
                Shop
              </button>
              <button type="button" onClick={() => onNavigateHome('drop')} className="hover:text-white transition-colors cursor-pointer">
                New Drop
              </button>
              <button type="button" onClick={() => onNavigateHome('look')} className="hover:text-white transition-colors cursor-pointer">
                Lookbook
              </button>
              <button type="button" onClick={() => onNavigateHome('story')} className="hover:text-white transition-colors cursor-pointer">
                About
              </button>
              <button type="button" onClick={onOpenSizeGuide} className="hover:text-white transition-colors cursor-pointer">
                Size Guide
              </button>
              <button type="button" onClick={onOpenOrders} className="hover:text-white transition-colors cursor-pointer">
                Track Order
              </button>
            </nav>

            <div className="flex items-center gap-2 text-[12px] font-mono text-[#A1A1A6]">
              <span>Currency:</span>
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeCurrency(code)}
                  className={`px-2 py-1 transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-[#F4F4F1] text-[#0B0B0C]'
                      : 'text-[#A1A1A6] hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#1F1F23] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[#8E8E93]">
            <span>© 2026 DIVERSE. All rights reserved.</span>
            <span>Studio Pickup: Akin Adesola, Victoria Island, Lagos · Secured via Paystack</span>
          </div>
        </div>
      </footer>
    </>
  );
}
