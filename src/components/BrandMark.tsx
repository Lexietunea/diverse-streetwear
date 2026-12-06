interface BrandMarkProps {
  className?: string;
}

/**
 * Exact geometric emblem preserved from the original diverse index.html (#lg symbol).
 */
export function BrandMark({ className = 'w-4 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 150 270"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M78 3C87 16 90 32 88 41C86 51 70 51 68 41C66 32 69 16 78 3Z" />
      <path d="M78 58C62 66 42 128 2 190C32 172 62 146 76 112C72 98 74 78 78 58Z" />
      <path d="M84 58C100 62 120 130 146 188C118 172 98 150 88 116C92 96 90 74 84 58Z" />
      <path d="M77 150C86 164 89 182 87 192C85 204 69 204 67 192C65 182 68 164 77 150Z" />
      <path d="M100 203C107 212 110 224 108 231C106 240 94 240 92 231C90 224 93 212 100 203Z" />
      <path d="M64 222C72 233 75 248 73 255C71 265 57 265 55 255C53 248 56 233 64 222Z" />
    </svg>
  );
}

interface TechnicalFlatProps {
  category: string;
  sku: string;
  gsm: number;
  name: string;
}

/**
 * Architectural garment technical spec plate used as a gallery angle inside PDP.
 */
export function TechnicalSpecPlate({ category, sku, gsm, name }: TechnicalFlatProps) {
  return (
    <div className="relative w-full h-full bg-[#E6E7E2] dark:bg-[#17171A] flex flex-col justify-between p-8 select-none text-[#0B0B0C] dark:text-[#F4F4F1]">
      <div className="flex items-start justify-between text-[11px] font-mono tracking-wider text-[#5A5A5E] dark:text-[#9A9AA0]">
        <div>
          <p>{sku}</p>
          <p className="mt-0.5">
            {gsm} GSM · {category}
          </p>
        </div>
        <BrandMark className="w-3.5 h-6 text-[#0B0B0C] dark:text-[#F4F4F1] opacity-75" />
      </div>

      <div className="flex items-center justify-center my-auto py-4">
        <svg
          viewBox="0 0 280 260"
          className="w-full max-w-[280px] text-[#0B0B0C] dark:text-[#F4F4F1]"
          fill="none"
        >
          <line
            x1="20"
            y1="226"
            x2="260"
            y2="226"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="3 3"
          />
          <line
            x1="240"
            y1="40"
            x2="240"
            y2="226"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="3 3"
          />

          {category === 'Bottoms' ? (
            <>
              <path
                d="M90 38 H190 L204 218 H152 L140 112 L128 218 H76 L90 38 Z"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="currentColor"
                fillOpacity="0.04"
              />
              <line x1="90" y1="54" x2="190" y2="54" stroke="currentColor" strokeWidth="1.2" />
              <line
                x1="114"
                y1="54"
                x2="112"
                y2="108"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <line
                x1="166"
                y1="54"
                x2="168"
                y2="108"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <text
                x="140"
                y="246"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.6"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                WIDE STRAIGHT OPENING · 26.5 CM
              </text>
            </>
          ) : category === 'Bags' ? (
            <>
              <rect
                x="78"
                y="88"
                width="124"
                height="130"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="currentColor"
                fillOpacity="0.04"
              />
              <path d="M108 88 C108 32, 172 32, 172 88" stroke="currentColor" strokeWidth="1.6" />
              <line
                x1="78"
                y1="186"
                x2="202"
                y2="186"
                stroke="currentColor"
                strokeDasharray="3 2"
                strokeOpacity="0.6"
              />
              <text
                x="140"
                y="246"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.6"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                STRUCTURED STUDIO CARRY · REINFORCED BASE
              </text>
            </>
          ) : category === 'Headwear' ? (
            <>
              <path
                d="M72 170 C72 88, 102 58, 140 58 C178 58, 208 88, 208 170 Z"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="currentColor"
                fillOpacity="0.04"
              />
              <rect
                x="66"
                y="152"
                width="148"
                height="44"
                rx="8"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="currentColor"
                fillOpacity="0.06"
              />
              <rect
                x="122"
                y="164"
                width="36"
                height="20"
                stroke="currentColor"
                strokeDasharray="2 2"
                strokeOpacity="0.7"
              />
              <text
                x="140"
                y="246"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.6"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                S/M (54–57 CM) · L/XL (58–62 CM)
              </text>
            </>
          ) : (
            <>
              <path
                d="M96 48 Q140 30 184 48 L230 88 L216 172 L192 162 V218 H88 V162 L64 172 L50 88 Z"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="currentColor"
                fillOpacity="0.04"
              />
              <path d="M114 48 Q140 82 166 48" stroke="currentColor" strokeWidth="1.3" />
              <line
                x1="88"
                y1="202"
                x2="192"
                y2="202"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 2"
                strokeOpacity="0.6"
              />
              <line
                x1="88"
                y1="138"
                x2="192"
                y2="138"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <circle cx="88" cy="138" r="2" fill="currentColor" />
              <circle cx="192" cy="138" r="2" fill="currentColor" />
              <text
                x="140"
                y="132"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.65"
                fontSize="8.5"
                fontFamily="IBM Plex Mono, monospace"
              >
                CHEST 62 CM (M)
              </text>
              <text
                x="140"
                y="246"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.6"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
              >
                DROP-SHOULDER BOXY PATTERN · PRE-SHRUNK
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="flex items-end justify-between border-t border-black/10 dark:border-white/10 pt-4">
        <div>
          <p className="text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0]">
            Technical flat sheet
          </p>
          <p className="text-sm font-medium mt-0.5">{name}</p>
        </div>
        <span className="text-[11px] font-mono text-[#5A5A5E] dark:text-[#9A9AA0] tabular-nums">
          TOLERANCE ±1.0 CM
        </span>
      </div>
    </div>
  );
}
