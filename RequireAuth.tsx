/**
 * MLB The Show–style OVR gem badge.
 *
 * Reproduces the faceted diamond-cut gem shape used for OVR badges
 * in MLB The Show: flat crown top, wide girdle, tapered pavilion/culet.
 * Inner "table" polygon + star-facet lines from inner vertices to centre.
 */

import { rarityFromOvr, type Rarity } from '@/lib/market';

interface GemColor {
  grad0: string;   // centre highlight
  grad1: string;   // mid fill
  grad2: string;   // deep edge
  border: string;  // outer stroke
  facet: string;   // inner facet line colour
}

const GEM: Record<Rarity, GemColor> = {
  diamond: {
    grad0: '#5ecfff',
    grad1: '#1a72c0',
    grad2: '#071530',
    border: '#90d8ff',
    facet: '#c8eeff',
  },
  gold: {
    grad0: '#ffe066',
    grad1: '#c07810',
    grad2: '#1e0e00',
    border: '#ffd040',
    facet: '#fff0a0',
  },
  silver: {
    grad0: '#d4e8f8',
    grad1: '#7090b0',
    grad2: '#0d1520',
    border: '#a8c8e8',
    facet: '#e0f0ff',
  },
  bronze: {
    grad0: '#e8a060',
    grad1: '#8a4810',
    grad2: '#180800',
    border: '#d08040',
    facet: '#f0c090',
  },
  common: {
    grad0: '#90a8c0',
    grad1: '#485870',
    grad2: '#0a1018',
    border: '#708090',
    facet: '#b0c8d8',
  },
};

/**
 * Shape definition (viewBox 0 0 72 80):
 *
 * Outer 7-sided polygon — flat crown top, widest at upper-third (girdle),
 * tapers to narrow pavilion, culet at bottom.
 *
 * Outer:  (16,4)·(56,4)·(68,28)·(68,44)·(54,66)·(36,76)·(18,66)·(4,44)·(4,28)
 * Inner:  (22,15)·(50,15)·(58,30)·(58,44)·(48,58)·(36,66)·(24,58)·(14,44)·(14,30)
 * Centre: (36, 40)
 */
const OUTER = '16,4 56,4 68,28 68,44 54,66 36,76 18,66 4,44 4,28';
const INNER = '22,15 50,15 58,30 58,44 48,58 36,66 24,58 14,44 14,30';
const CX = 36;
const CY = 40;

// Pairs of [outer vertex, inner vertex] for crown facet lines
const CROWN_LINES: [string, string][] = [
  ['16,4',  '22,15'],
  ['56,4',  '50,15'],
  ['68,28', '58,30'],
  ['68,44', '58,44'],
  ['54,66', '48,58'],
  ['36,76', '36,66'],
  ['18,66', '24,58'],
  ['4,44',  '14,44'],
  ['4,28',  '14,30'],
];

// Inner vertices for the star-facet lines to centre
const INNER_PTS = [
  [22, 15], [50, 15],
  [58, 30], [58, 44],
  [48, 58], [36, 66],
  [24, 58], [14, 44], [14, 30],
];

interface RarityGemProps {
  ovr: number;
  size?: number;
}

export function RarityGem({ ovr, size = 58 }: RarityGemProps) {
  const rarity = rarityFromOvr(ovr) as Rarity;
  const c = GEM[rarity];
  // unique ids per instance so multiple gems on same page don't clash
  const uid = `gem-${rarity}-${size}`;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size * (80 / 72) }}
    >
      <svg
        viewBox="0 0 72 80"
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
      >
        <defs>
          {/* Radial gradient: bright highlight top-centre → deep edge */}
          <radialGradient
            id={`${uid}-g`}
            cx="50%"
            cy="30%"
            r="65%"
            gradientUnits="objectBoundingBox"
          >
            <stop offset="0%"   stopColor={c.grad0} stopOpacity="0.95" />
            <stop offset="45%"  stopColor={c.grad1} />
            <stop offset="100%" stopColor={c.grad2} />
          </radialGradient>

          {/* Drop-shadow / outer glow */}
          <filter id={`${uid}-f`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values={`0 0 0 0 ${hexFrac(c.border, 0)}
                       0 0 0 0 ${hexFrac(c.border, 1)}
                       0 0 0 0 ${hexFrac(c.border, 2)}
                       0 0 0 0.55 0`}
              result="glow"
            />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── Outer gem body ── */}
        <polygon
          points={OUTER}
          fill={`url(#${uid}-g)`}
          stroke={c.border}
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter={`url(#${uid}-f)`}
        />

        {/* ── Inner table face (crown face) ── */}
        <polygon
          points={INNER}
          fill="none"
          stroke={c.facet}
          strokeWidth="1.2"
          opacity="0.65"
        />

        {/* ── Crown facet lines (outer vertex → inner vertex) ── */}
        {CROWN_LINES.map(([o, i], k) => (
          <line
            key={k}
            x1={o.split(',')[0]} y1={o.split(',')[1]}
            x2={i.split(',')[0]} y2={i.split(',')[1]}
            stroke={c.facet}
            strokeWidth="0.9"
            opacity="0.55"
          />
        ))}

        {/* ── Star-facet lines (inner vertex → centre) ── */}
        {INNER_PTS.map(([x, y], k) => (
          <line
            key={k}
            x1={x} y1={y}
            x2={CX} y2={CY}
            stroke={c.facet}
            strokeWidth="0.7"
            opacity="0.35"
          />
        ))}

        {/* ── Top highlight sliver (crown reflection) ── */}
        <polygon
          points="22,15 50,15 56,4 16,4"
          fill={c.facet}
          opacity="0.12"
        />
      </svg>

      {/* OVR number */}
      <span
        className="relative z-10 select-none font-black leading-none text-white"
        style={{
          fontSize: size * 0.31,
          textShadow: `0 1px 3px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.6)`,
          marginTop: size * 0.06, // push slightly below centre for visual balance
        }}
      >
        {ovr}
      </span>
    </div>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Extract a normalised (0–1) channel from a CSS hex colour (#rrggbb). */
function hexFrac(hex: string, channel: 0 | 1 | 2): number {
  const h = hex.replace('#', '');
  const val = parseInt(h.slice(channel * 2, channel * 2 + 2), 16);
  return +(val / 255).toFixed(3);
}
