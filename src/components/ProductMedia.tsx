import { useEffect, useState } from 'react';
import type { Colorway, DesignFinish, GarmentPlacement, Product } from '../data/catalog';
import { BrandMark } from './BrandMark';

interface ProductMediaProps {
  product: Product;
  colorway: Colorway;
  finish?: DesignFinish;
  variant?: 'studio' | 'editorial';
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Compact mode slightly reduces fine overlay text inside small cart/search thumbnails */
  compact?: boolean;
}

interface BrandOverlayProps {
  placement: GarmentPlacement;
  finish: DesignFinish;
  isLightFabric: boolean;
  compact: boolean;
}

/**
 * Renders the exact diverse SVG emblem & architectural brand graphics mapped
 * precisely onto each studio garment photograph. Switches cleanly to ink/thread
 * contrast based on fabric lightness, or hides completely for Plain blanks.
 */
function GarmentBrandOverlay({
  placement,
  finish,
  isLightFabric,
  compact,
}: BrandOverlayProps) {
  if (finish === 'plain') return null;

  const toneClass = isLightFabric ? 'embroidery-dark' : 'embroidery-light';
  const ruleColor = isLightFabric ? 'bg-[#161618]/50' : 'bg-[#EBEBE5]/45';
  const patchClass = isLightFabric
    ? 'bg-[#151517] text-[#F0F0EA] border-[#2C2C30]'
    : 'bg-[#111113]/92 text-[#ECECE6] border-[#F0F0EA]/25';

  // HOODIE (front centered on obsidian & chalk-bone ghost mannequin shots)
  if (placement === 'hoodie') {
    if (finish === 'graphic') {
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center select-none ${toneClass} ${
            compact ? 'scale-[0.55]' : 'w-[34%]'
          } opacity-[0.88]`}
        >
          <div className="w-full flex items-center gap-1.5 mb-1.5">
            <span className={`h-[0.75px] flex-1 ${ruleColor}`} />
            {!compact && (
              <span className="font-mono text-[clamp(5px,0.55vw,7.5px)] tracking-[0.22em] opacity-80 whitespace-nowrap">
                EST · 01
              </span>
            )}
            <span className={`h-[0.75px] flex-1 ${ruleColor}`} />
          </div>
          <BrandMark className="w-[34%] max-w-[44px] h-auto" />
          <span className="mt-1 font-display font-extrabold text-[clamp(9px,1.2vw,16px)] tracking-[0.14em] leading-none">
            diverse
          </span>
          {!compact && (
            <>
              <span className={`mt-1.5 h-[0.75px] w-full ${ruleColor}`} />
              <span className="mt-1 font-mono text-[clamp(4.5px,0.48vw,6.5px)] tracking-[0.22em] opacity-78 uppercase whitespace-nowrap">
                Different by nature
              </span>
            </>
          )}
        </div>
      );
    }

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[41%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none ${toneClass} opacity-[0.88]`}
      >
        <BrandMark className={compact ? 'w-2.5 h-auto' : 'w-6 sm:w-7 h-auto'} />
        {!compact && (
          <span className="mt-1 font-display font-bold text-[clamp(7px,0.72vw,10px)] tracking-[0.22em] leading-none opacity-90">
            diverse
          </span>
        )}
      </div>
    );
  }

  // TEE (mock-rib boxy tee studio shot)
  if (placement === 'tee') {
    if (finish === 'graphic') {
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center select-none ${toneClass} ${
            compact ? 'scale-[0.55]' : 'w-[35%]'
          } opacity-[0.86]`}
        >
          <span className={`h-[1px] w-full mb-1.5 ${ruleColor}`} />
          <div className="flex items-center justify-center gap-2">
            <BrandMark className="w-[26%] max-w-[34px] h-auto" />
            <div className="text-left">
              <span className="block font-display font-extrabold text-[clamp(9px,1.15vw,15px)] tracking-[0.06em] leading-none">
                diverse
              </span>
              {!compact && (
                <span className="block mt-1 font-mono text-[clamp(4.5px,0.48vw,6.5px)] tracking-[0.18em] uppercase opacity-75 whitespace-nowrap">
                  Different by nature
                </span>
              )}
            </div>
          </div>
          <span className={`h-[1px] w-full mt-1.5 ${ruleColor}`} />
          {!compact && (
            <span className="mt-1 font-mono text-[clamp(4.5px,0.44vw,6px)] tracking-[0.26em] opacity-65">
              280 GSM · DROP 01
            </span>
          )}
        </div>
      );
    }

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[39%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none ${toneClass} opacity-[0.86]`}
      >
        <BrandMark className={compact ? 'w-2.5 h-auto' : 'w-6 sm:w-7 h-auto'} />
        {!compact && (
          <span className="mt-1 font-display font-bold text-[clamp(7px,0.7vw,9.5px)] tracking-[0.22em] leading-none opacity-90">
            diverse
          </span>
        )}
      </div>
    );
  }

  // PLEATED UTILITY TROUSER (subtle left-thigh embroidery beneath slant pocket)
  if (placement === 'trouser') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[61.5%] top-[28.5%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 select-none ${toneClass} opacity-[0.82]`}
      >
        <BrandMark className={compact ? 'w-1.5 h-auto' : 'w-3 sm:w-3.5 h-auto'} />
        {!compact && (
          <span className="font-display font-bold text-[clamp(6px,0.58vw,8px)] tracking-[0.16em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  // CROPPED CANVAS WORK JACKET (left-chest stitched mark, optional dual-chest graphic)
  if (placement === 'jacket') {
    if (finish === 'graphic') {
      return (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[38.5%] top-[39%] -translate-x-1/2 -translate-y-1/2 select-none ${toneClass} opacity-[0.86]`}
          >
            <BrandMark className={compact ? 'w-2 h-auto' : 'w-4 sm:w-4.5 h-auto'} />
          </div>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[60.5%] top-[39%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-start select-none ${toneClass} opacity-[0.86]`}
          >
            <span className="font-display font-extrabold text-[clamp(6px,0.7vw,10px)] tracking-[0.14em] leading-none">
              diverse
            </span>
            {!compact && (
              <span className="mt-0.5 font-mono text-[clamp(4px,0.42vw,5.5px)] tracking-[0.18em] opacity-75 uppercase">
                Studio · 01
              </span>
            )}
          </div>
        </>
      );
    }

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[60%] top-[39.5%] -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 select-none ${
          compact ? 'px-0.5 py-0.5' : 'px-1.5 py-1'
        } border ${patchClass} shadow-xs opacity-[0.9]`}
      >
        <BrandMark className={compact ? 'w-1.5 h-auto' : 'w-2.5 h-auto'} />
        {!compact && (
          <span className="font-display font-bold text-[clamp(5.5px,0.55vw,7.5px)] tracking-[0.16em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  // MONOLITH 18OZ CANVAS TOTE (centered flat front panel between the twin webbing straps)
  if (placement === 'tote') {
    if (finish === 'graphic') {
      return (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center select-none ${toneClass} ${
            compact ? 'scale-[0.55]' : 'w-[24%]'
          } opacity-[0.88]`}
        >
          <span className={`h-[0.75px] w-full mb-1.5 ${ruleColor}`} />
          <BrandMark className="w-[46%] max-w-[40px] h-auto" />
          <span className="mt-1 font-display font-extrabold text-[clamp(8px,1.05vw,14px)] tracking-[0.14em] leading-none">
            diverse
          </span>
          {!compact && (
            <>
              <span className={`h-[0.75px] w-full mt-1.5 ${ruleColor}`} />
              <span className="mt-1 font-mono text-[clamp(4px,0.42vw,6px)] tracking-[0.16em] uppercase opacity-75">
                Heavyweight · 18oz
              </span>
            </>
          )}
        </div>
      );
    }

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[62.5%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center select-none ${toneClass} opacity-[0.88]`}
      >
        <BrandMark className={compact ? 'w-2.5 h-auto' : 'w-6 sm:w-7 h-auto'} />
        {!compact && (
          <span className="mt-1 font-display font-bold text-[clamp(7px,0.74vw,10.5px)] tracking-[0.22em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  // TRANSIT CROSSBODY BAG (stitched tonal woven patch on lower-right corner of matte storm flap)
  if (placement === 'crossbody') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[63.5%] top-[53%] -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 select-none border ${patchClass} ${
          compact ? 'px-1 py-0.5' : 'px-2 py-1'
        } shadow-sm opacity-[0.92]`}
      >
        <BrandMark className={compact ? 'w-1.5 h-auto' : 'w-2.5 h-auto'} />
        {!compact && (
          <span className="font-display font-bold text-[clamp(5.5px,0.52vw,7.5px)] tracking-[0.18em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  // RIBBED KNIT HEADWARMER (woven stitched cuff patch centered on the thick turn-up cuff)
  if (placement === 'headwarmer') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[64.5%] -translate-x-1/2 -translate-y-1/2 inline-flex flex-col items-center justify-center select-none border ${patchClass} ${
          compact ? 'px-1.5 py-0.5' : 'px-3 py-1.5'
        } shadow-[0_2px_6px_rgba(0,0,0,0.35)]`}
      >
        <BrandMark className={compact ? 'w-1.5 h-auto' : 'w-3.5 sm:w-4 h-auto'} />
        {!compact && (
          <span className="mt-0.5 font-display font-bold text-[clamp(6px,0.58vw,8px)] tracking-[0.2em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  // 6-PANEL TWILL CAP (3D satin-stitch emblem angled softly onto the 3/4 crown panel)
  if (placement === 'cap') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[40.5%] top-[44.5%] -translate-x-1/2 -translate-y-1/2 -rotate-[5deg] skew-y-[5deg] flex flex-col items-center select-none ${toneClass} opacity-[0.9]`}
      >
        <BrandMark className={compact ? 'w-2 h-auto' : 'w-5 sm:w-6 h-auto'} />
        {!compact && (
          <span className="mt-0.5 font-display font-bold text-[clamp(5.5px,0.54vw,7.5px)] tracking-[0.18em] leading-none">
            diverse
          </span>
        )}
      </div>
    );
  }

  return null;
}

/**
 * Resilient product photograph renderer supporting dark/light base image swaps,
 * calibrated garment-dye colourway tints, exact brand logo/graphic overlays,
 * and a styled fallback frame so no broken image ever appears.
 */
export function ProductMedia({
  product,
  colorway,
  finish,
  variant = 'studio',
  className = '',
  imgClassName = '',
  priority = false,
  compact = false,
}: ProductMediaProps) {
  const [failed, setFailed] = useState(false);

  const src =
    variant === 'editorial'
      ? product.editorialImage
      : colorway.imageOverride ?? product.image;

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const resolvedFinish = finish ?? product.defaultFinish;
  const tintClass = variant === 'studio' ? colorway.tintClass ?? 'tint-none' : 'tint-none';

  if (failed) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center bg-[#E6E7E2] dark:bg-[#19191C] text-[#0B0B0C] dark:text-[#F4F4F1] p-6 text-center ${className}`}
      >
        <BrandMark className="w-8 h-14 opacity-35 mb-3" />
        <span className="text-xs font-mono tracking-wider opacity-60">{product.sku}</span>
        <span className="text-sm font-medium mt-1">{product.name}</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#E7E8E3] dark:bg-[#19191C] ${className}`}>
      <div
        className={`relative w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      >
        <img
          src={src}
          alt={`${product.name} — ${colorway.name} (${resolvedFinish})`}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-[filter] duration-300 ${
            variant === 'editorial'
              ? product.editorialObjectPosition ?? 'object-center'
              : `object-center studio-photo-soft ${tintClass}`
          }`}
        />

        {variant === 'studio' && (
          <GarmentBrandOverlay
            placement={product.placement}
            finish={resolvedFinish}
            isLightFabric={Boolean(colorway.isLightFabric)}
            compact={compact}
          />
        )}
      </div>
    </div>
  );
}
