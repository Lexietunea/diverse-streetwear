import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { BOTTOMS_SIZE_CHART, TOPS_SIZE_CHART, type SizeCode } from '../data/catalog';

interface SizeGuideModalProps {
  open: boolean;
  initialTab?: 'tops' | 'bottoms';
  onClose: () => void;
}

type FitPreference = 'closer' | 'standard' | 'oversized';

export function SizeGuideModal({
  open,
  initialTab = 'tops',
  onClose,
}: SizeGuideModalProps) {
  const [tab, setTab] = useState<'tops' | 'bottoms'>(initialTab);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [heightCm, setHeightCm] = useState(178);
  const [weightKg, setWeightKg] = useState(74);
  const [fitPref, setFitPref] = useState<FitPreference>('standard');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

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

  const recommended = useMemo<{ size: SizeCode; note: string }>(() => {
    const score = (heightCm - 155) * 0.45 + (weightKg - 50) * 0.85;
    let index = 2; // M baseline
    if (score < 14) index = 0; // XS
    else if (score < 24) index = 1; // S
    else if (score < 36) index = 2; // M
    else if (score < 48) index = 3; // L
    else if (score < 60) index = 4; // XL
    else index = 5; // XXL

    if (fitPref === 'closer') index -= 1;
    if (fitPref === 'oversized') index += 1;

    const topScale: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const botScale: SizeCode[] = ['S', 'M', 'L', 'XL', 'XXL'];

    if (tab === 'bottoms') {
      const clamped = Math.max(0, Math.min(botScale.length - 1, index - 1));
      const size = botScale[clamped];
      return {
        size,
        note:
          fitPref === 'oversized'
            ? 'Generous wide drape with internal waist drawcord cinch.'
            : 'Intended straight relaxed stack over sneakers or boots.',
      };
    }

    const clamped = Math.max(0, Math.min(topScale.length - 1, index));
    const size = topScale[clamped];
    return {
      size,
      note:
        fitPref === 'closer'
          ? 'All tops are cut boxy — sizing down delivers a cleaner shoulder.'
          : fitPref === 'oversized'
          ? 'Pronounced drop-shoulder drape with generous sleeve volume.'
          : 'True to our intended boxy Essentials silhouette.',
    };
  }, [heightCm, weightKg, fitPref, tab]);

  if (!open) return null;

  const fmt = (cm: number) =>
    unit === 'cm' ? `${cm} cm` : `${(cm / 2.54).toFixed(1)}"`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-[#F7F7F5] dark:bg-[#111113] text-[#0B0B0C] dark:text-[#F4F4F1] border border-[#DCDCD7] dark:border-[#26262B] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-[#E0E0DC] dark:border-[#222226] flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
              Garment specifications
            </p>
            <h2 id="size-guide-title" className="font-display text-xl font-bold mt-0.5">
              Size & Fit Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="w-9 h-9 inline-flex items-center justify-center text-[#5A5A5E] hover:text-[#0B0B0C] dark:text-[#9A9AA0] dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto drawer-scroll space-y-8">
          {/* Category + unit segmented controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center border border-[#D4D4CE] dark:border-[#2C2C32]">
              <button
                type="button"
                onClick={() => setTab('tops')}
                className={`px-4 h-9 text-[13px] font-medium cursor-pointer transition-colors ${
                  tab === 'tops'
                    ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                    : 'text-[#5A5A5E] dark:text-[#A1A1A6]'
                }`}
              >
                Tops & Outerwear
              </button>
              <button
                type="button"
                onClick={() => setTab('bottoms')}
                className={`px-4 h-9 text-[13px] font-medium cursor-pointer transition-colors ${
                  tab === 'bottoms'
                    ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                    : 'text-[#5A5A5E] dark:text-[#A1A1A6]'
                }`}
              >
                Bottoms
              </button>
            </div>

            <div className="flex items-center border border-[#D4D4CE] dark:border-[#2C2C32] font-mono text-[12px]">
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 h-9 cursor-pointer transition-colors ${
                  unit === 'cm'
                    ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                    : 'text-[#5A5A5E] dark:text-[#A1A1A6]'
                }`}
              >
                CM
              </button>
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`px-3 h-9 cursor-pointer transition-colors ${
                  unit === 'in'
                    ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                    : 'text-[#5A5A5E] dark:text-[#A1A1A6]'
                }`}
              >
                IN
              </button>
            </div>
          </div>

          {/* Smart Fit Recommender */}
          <div className="p-5 bg-[#EFEFED] dark:bg-[#17171A] border border-[#E0E0DC] dark:border-[#242429]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DCDCD7] dark:border-[#28282D]">
              <div>
                <p className="text-[13px] font-semibold">Quick fit recommender</p>
                <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                  Adjust your stats for a suggested Essentials size.
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0] block">
                  Suggested
                </span>
                <span className="font-display text-2xl font-extrabold">{recommended.size}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block">
                <div className="flex justify-between text-[12px] mb-1.5">
                  <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Height</span>
                  <span className="font-mono tabular-nums">
                    {heightCm} cm ({Math.floor(heightCm / 30.48)}'{Math.round((heightCm % 30.48) / 2.54)}")
                  </span>
                </div>
                <input
                  type="range"
                  min={152}
                  max={204}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full accent-[#0B0B0C] dark:accent-[#F4F4F1] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-[12px] mb-1.5">
                  <span className="text-[#5A5A5E] dark:text-[#9A9AA0]">Weight</span>
                  <span className="font-mono tabular-nums">
                    {weightKg} kg ({Math.round(weightKg * 2.205)} lb)
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={120}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-[#0B0B0C] dark:accent-[#F4F4F1] cursor-pointer"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0] mr-1">Drape:</span>
              {(
                [
                  { id: 'closer', label: 'Closer fit' },
                  { id: 'standard', label: 'Boxy (intended)' },
                  { id: 'oversized', label: 'Extra oversized' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFitPref(opt.id)}
                  className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                    fitPref === opt.id
                      ? 'bg-[#0B0B0C] text-white dark:bg-[#F4F4F1] dark:text-[#0B0B0C]'
                      : 'bg-white dark:bg-[#0E0E10] text-[#5A5A5E] dark:text-[#A1A1A6] border border-[#DCDCD7] dark:border-[#2A2A30]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="mt-3 text-[12px] text-[#525257] dark:text-[#A1A1A6]">{recommended.note}</p>
          </div>

          {/* Flat garment measurement table */}
          <div className="overflow-x-auto">
            {tab === 'tops' ? (
              <table className="w-full text-left border-collapse font-mono text-[13px] tabular-nums">
                <thead>
                  <tr className="border-b border-[#DCDCD7] dark:border-[#26262B] text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 px-3 font-medium">Half Chest</th>
                    <th className="py-2.5 px-3 font-medium">Body Length</th>
                    <th className="py-2.5 px-3 font-medium">Shoulder</th>
                    <th className="py-2.5 pl-3 font-medium">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E6E2] dark:divide-[#1E1E22]">
                  {TOPS_SIZE_CHART.map((row) => {
                    const isRec = row.size === recommended.size;
                    return (
                      <tr
                        key={row.size}
                        className={
                          isRec ? 'bg-black/[0.045] dark:bg-white/[0.06] font-medium' : ''
                        }
                      >
                        <td className="py-3 pr-4">
                          {row.size}
                          {isRec && (
                            <span className="ml-2 font-sans text-[11px] text-[#5A5A5E] dark:text-[#A1A1A6]">
                              Suggested
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">{fmt(row.chestCm)}</td>
                        <td className="py-3 px-3">{fmt(row.lengthCm)}</td>
                        <td className="py-3 px-3">{fmt(row.shoulderCm)}</td>
                        <td className="py-3 pl-3">{fmt(row.sleeveCm)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse font-mono text-[13px] tabular-nums">
                <thead>
                  <tr className="border-b border-[#DCDCD7] dark:border-[#26262B] text-[11px] text-[#5A5A5E] dark:text-[#9A9AA0]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 px-3 font-medium">Fits Waist</th>
                    <th className="py-2.5 px-3 font-medium">Flat Waist</th>
                    <th className="py-2.5 px-3 font-medium">Inseam</th>
                    <th className="py-2.5 pl-3 font-medium">Leg Opening</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E6E2] dark:divide-[#1E1E22]">
                  {BOTTOMS_SIZE_CHART.map((row) => {
                    const isRec = row.size === recommended.size;
                    return (
                      <tr
                        key={row.size}
                        className={
                          isRec ? 'bg-black/[0.045] dark:bg-white/[0.06] font-medium' : ''
                        }
                      >
                        <td className="py-3 pr-4">
                          {row.size}
                          {isRec && (
                            <span className="ml-2 font-sans text-[11px] text-[#5A5A5E] dark:text-[#A1A1A6]">
                              Suggested
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">{row.waistIn}</td>
                        <td className="py-3 px-3">{fmt(row.waistCm)}</td>
                        <td className="py-3 px-3">{fmt(row.inseamCm)}</td>
                        <td className="py-3 pl-3">{fmt(row.legOpenCm)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <p className="text-[12px] text-[#5A5A5E] dark:text-[#9A9AA0]">
            Measurements are taken flat on pre-shrunk garments. Allow ±1.0 cm hand-cut tolerance.
          </p>
        </div>
      </div>
    </div>
  );
}
