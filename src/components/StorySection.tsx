import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface CraftPoint {
  id: string;
  num: string;
  label: string;
  metric: string;
  detail: string;
  x: number;
  y: number;
}

const CRAFT_POINTS: CraftPoint[] = [
  {
    id: 'collar',
    num: '01',
    label: 'Reinforced neckline & hood',
    metric: 'Double-layered · 0 cords',
    detail:
      'Self-lined hoods and 3 cm mock-rib collars engineered to frame the jawline cleanly without losing tension after repeated wear.',
    x: 100,
    y: 48,
  },
  {
    id: 'shoulder',
    num: '02',
    label: 'Dropped architectural seam',
    metric: 'Flatlock double-needle',
    detail:
      'Extended shoulder slopes remove underarm bulk and create a calm, boxy silhouette that stacks effortlessly over layers.',
    x: 152,
    y: 74,
  },
  {
    id: 'emblem',
    num: '03',
    label: 'Quiet tonal branding',
    metric: '12,400 stitch density',
    detail:
      'Our abstract emblem is satin-stitched tone-on-tone with mercerized matte thread — recognizable up close, restrained from across the room.',
    x: 100,
    y: 118,
  },
  {
    id: 'fabric',
    num: '04',
    label: 'Custom-milled cotton',
    metric: '280 – 510 GSM · <1.5% shrink',
    detail:
      'Pre-shrunk, enzyme-washed ring-spun cotton selected for substantial dry drape and breathability suited for Lagos humidity and cool evenings alike.',
    x: 136,
    y: 174,
  },
];

interface StorySectionProps {
  onOpenSizeGuide: () => void;
  onExploreHoodie: () => void;
}

export function StorySection({ onOpenSizeGuide, onExploreHoodie }: StorySectionProps) {
  const [selectedId, setSelectedId] = useState<string>(CRAFT_POINTS[2].id);
  const activePoint = CRAFT_POINTS.find((p) => p.id === selectedId) ?? CRAFT_POINTS[0];

  return (
    <>
      {/* Editorial scrolling typographic divider (preserves original .big motif cleanly) */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-y border-[#E0E0DC] dark:border-[#222226] py-5 sm:py-7 marquee-wrap bg-[#F1F1EE] dark:bg-[#101012]"
      >
        <div className="animate-marquee-slow flex items-center font-display font-extrabold text-[clamp(1.75rem,3.6vw,3rem)] tracking-[-0.03em] text-[#0B0B0C] dark:text-[#F4F4F1]">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="inline-flex items-center whitespace-nowrap">
              <span className="px-7">Different by nature</span>
              <span className="text-[#8E8E93] font-normal">/</span>
              <span className="px-7">diverse</span>
              <span className="text-[#8E8E93] font-normal">/</span>
              <span className="px-7 text-[#6E6E73] dark:text-[#7E7E85]">The Essentials 01</span>
              <span className="text-[#8E8E93] font-normal">/</span>
            </div>
          ))}
        </div>
      </div>

      {/* Preserves the iconic 3-panel layout (Garment Blueprint · Manifesto · Embroidered Plaque) */}
      <section
        id="story"
        className="scroll-mt-20 w-full bg-[#0B0B0C] text-[#F4F4F1] border-b border-[#222226]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Panel 1: Interactive Garment Construction Blueprint */}
          <div className="lg:col-span-4 relative flex flex-col justify-between p-8 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-[#222226] bg-[#101012]">
            <div className="flex items-center justify-between text-[12px] font-mono text-[#9A9AA0]">
              <span>Garment inspector</span>
              <span>Select a marker</span>
            </div>

            <div className="relative my-8 flex items-center justify-center">
              <svg
                viewBox="0 0 200 225"
                className="w-full max-w-[270px] h-auto select-none"
                role="img"
                aria-label="Interactive diverse garment blueprint"
              >
                {/* Exact original garment silhouette upgraded with crisp seam lines */}
                <path
                  d="M60 40Q100 22 140 40L184 76 172 150 150 140V216H50V140L28 150 16 76Z"
                  fill="#0B0B0C"
                  stroke="#2E2E33"
                  strokeWidth="1.2"
                />
                <path
                  d="M78 40Q100 78 122 40"
                  fill="none"
                  stroke="#2C2C31"
                  strokeWidth="2.4"
                />
                <path
                  d="M50 202H150"
                  fill="none"
                  stroke="#26262B"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <path
                  d="M50 140L60 40M150 140L140 40"
                  fill="none"
                  stroke="#222227"
                  strokeWidth="0.9"
                  strokeDasharray="2 3"
                />
                {/* Center chest tonal emblem */}
                <g transform="translate(88, 92) scale(0.16)" fill="#C4C4C0" opacity="0.88">
                  <path d="M78 3C87 16 90 32 88 41C86 51 70 51 68 41C66 32 69 16 78 3Z" />
                  <path d="M78 58C62 66 42 128 2 190C32 172 62 146 76 112C72 98 74 78 78 58Z" />
                  <path d="M84 58C100 62 120 130 146 188C118 172 98 150 88 116C92 96 90 74 84 58Z" />
                  <path d="M77 150C86 164 89 182 87 192C85 204 69 204 67 192C65 182 68 164 77 150Z" />
                  <path d="M100 203C107 212 110 224 108 231C106 240 94 240 92 231C90 224 93 212 100 203Z" />
                  <path d="M64 222C72 233 75 248 73 255C71 265 57 265 55 255C53 248 56 233 64 222Z" />
                </g>

                {/* Interactive numbered hotspots */}
                {CRAFT_POINTS.map((pt) => {
                  const isActive = pt.id === selectedId;
                  return (
                    <g
                      key={pt.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedId(pt.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${pt.label}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(pt.id);
                        }
                      }}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 13 : 10}
                        fill={isActive ? '#F4F4F1' : '#1E1E22'}
                        stroke="#F4F4F1"
                        strokeOpacity={isActive ? 1 : 0.45}
                        strokeWidth="1"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 3}
                        textAnchor="middle"
                        fontSize="7.5"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="500"
                        fill={isActive ? '#0B0B0C' : '#F4F4F1'}
                      >
                        {pt.num}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active hotspot readout */}
            <div className="border-t border-[#242429] pt-5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[14px] font-semibold text-white">
                  {activePoint.num}. {activePoint.label}
                </p>
                <span className="font-mono text-[11px] text-[#A1A1A6] whitespace-nowrap">
                  {activePoint.metric}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#A1A1A6]">{activePoint.detail}</p>
            </div>
          </div>

          {/* Panel 2: Brand Manifesto & Proof Specs */}
          <div className="lg:col-span-5 flex flex-col justify-between p-8 sm:p-10 lg:p-14 border-b lg:border-b-0 lg:border-r border-[#222226]">
            <div>
              <p className="text-[13px] font-medium text-[#A1A1A6] mb-3">Our story</p>
              <h2 className="font-display font-extrabold text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] tracking-[-0.03em] text-white">
                More than
                <br />
                just clothes.
              </h2>
              <p className="mt-6 text-[15px] sm:text-[16px] leading-[1.68] text-[#C8C8CC] max-w-[46ch]">
                <strong className="font-semibold text-white">DIVERSE</strong> was built on the
                belief that style should be simple, clean, and real. We create heavyweight pieces
                for people who move different, think different, and express themselves without
                noise or limits.
              </p>

              {/* Verifiable craft spec list */}
              <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[#222226] pt-7">
                <div>
                  <p className="font-mono text-[22px] font-medium tabular-nums text-white">480 GSM</p>
                  <p className="text-[12px] text-[#9A9AA0] mt-1">Heavy loopback fleece weight</p>
                </div>
                <div>
                  <p className="font-mono text-[22px] font-medium tabular-nums text-white">280 GSM</p>
                  <p className="text-[12px] text-[#9A9AA0] mt-1">Dry-hand combed tee jersey</p>
                </div>
                <div>
                  <p className="font-mono text-[22px] font-medium tabular-nums text-white">&lt; 1.5%</p>
                  <p className="text-[12px] text-[#9A9AA0] mt-1">Post-wash shrinkage tolerance</p>
                </div>
                <div>
                  <p className="font-mono text-[22px] font-medium tabular-nums text-white">48 hrs</p>
                  <p className="text-[12px] text-[#9A9AA0] mt-1">Lagos courier dispatch window</p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreHoodie}
                className="group h-11 px-5 inline-flex items-center gap-2.5 bg-[#F4F4F1] text-[#0B0B0C] text-[13px] font-semibold whitespace-nowrap shrink-0 hover:bg-white transition-colors cursor-pointer"
              >
                <span>Inspect flagship hoodie</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="h-11 px-5 inline-flex items-center border border-[#34343A] text-[#F4F4F1] text-[13px] font-medium whitespace-nowrap shrink-0 hover:border-white/70 transition-colors cursor-pointer"
              >
                Size & fit guide
              </button>
            </div>
          </div>

          {/* Panel 3: Tactile Embroidered Emblem Plaque (honors original .s3 .emb) */}
          <div className="lg:col-span-3 relative flex flex-col items-center justify-center p-12 lg:p-10 bg-[#161619] overflow-hidden">
            {/* Subtle woven fabric hatch lines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 6px)',
              }}
            />

            <div
              role="img"
              aria-label="Embroidered diverse logo detail on heavy loopback cotton"
              className="relative z-10 flex flex-col items-center justify-center text-center"
            >
              <div className="w-40 h-52 flex flex-col items-center justify-center border border-white/10 bg-[#1B1B1F]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <BrandMark className="w-12 h-[86px] text-[#DEDED8] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                <span className="mt-4 font-display text-[17px] font-bold tracking-[0.14em] text-[#DEDED8]">
                  diverse
                </span>
              </div>
              <p className="mt-5 font-mono text-[11px] tracking-[0.06em] text-[#9A9AA0]">
                Satin-stitch tonal mark · 1:1
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
