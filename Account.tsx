// Market + card presentation helpers for MLB The Show Live Series listings.

export type Rarity = 'diamond' | 'gold' | 'silver' | 'bronze' | 'common';

/**
 * MLB The Show card rarity tiers derived from overall rating (OVR).
 * Diamond 85+, Gold 80-84, Silver 75-79, Bronze 65-74, Common below.
 */
export function rarityFromOvr(ovr: number | null | undefined): Rarity {
  if (ovr == null) return 'common';
  if (ovr >= 85) return 'diamond';
  if (ovr >= 80) return 'gold';
  if (ovr >= 75) return 'silver';
  if (ovr >= 65) return 'bronze';
  return 'common';
}

export interface RarityStyle {
  /** Accent hex used for rings, glows and the OVR badge. */
  accent: string;
  label: string;
}

export const RARITY_STYLES: Record<Rarity, RarityStyle> = {
  diamond: { accent: '#38bdf8', label: 'Diamond' },
  gold: { accent: '#f5c542', label: 'Gold' },
  silver: { accent: '#cbd5e1', label: 'Silver' },
  bronze: { accent: '#d08b4f', label: 'Bronze' },
  common: { accent: '#94a3b8', label: 'Common' },
};

export function rarityStyle(ovr: number | null | undefined): RarityStyle {
  return RARITY_STYLES[rarityFromOvr(ovr)];
}

/** MLB The Show currency ("stubs") formatting, e.g. 12500 -> "12,500". */
export function formatStubs(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return Math.round(n).toLocaleString('en-US');
}

/** Signed percentage, e.g. 4.2 -> "+4.2%", -1.5 -> "-1.5%". */
export function formatPct(n: number | null | undefined): string | null {
  if (n == null || Number.isNaN(n)) return null;
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

/** Signed stub amount, e.g. 1200 -> "+1,200", -80 -> "-80". */
export function formatSignedStubs(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  const sign = n > 0 ? '+' : n < 0 ? '-' : '';
  return `${sign}${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
}

/** Stub price that reads "—" when there is no market (0 / missing). */
export function formatPrice(n: number | null | undefined): string {
  return n && n > 0 ? formatStubs(n) : '—';
}

// ── Roster Update (RU) prediction display helpers ────────────────────────────

export type Trend = 'up' | 'down' | 'stable';
export type ValueGainTier = 'high' | 'moderate' | 'low';

export interface TrendStyle {
  text: string;
  bg: string;
  ring: string;
  label: string;
}

export const TREND_STYLE: Record<Trend, TrendStyle> = {
  up: { text: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-400/30', label: 'Trending up' },
  down: { text: 'text-rose-400', bg: 'bg-rose-500/15', ring: 'ring-rose-400/30', label: 'Trending down' },
  stable: { text: 'text-slate-300', bg: 'bg-white/10', ring: 'ring-white/15', label: 'Stable' },
};

export interface ValueGainStyle {
  label: string;
  text: string;
  bg: string;
  ring: string;
}

export const VALUE_GAIN_STYLE: Record<ValueGainTier, ValueGainStyle> = {
  high: { label: 'High value', text: 'text-emerald-300', bg: 'bg-emerald-500/12', ring: 'ring-emerald-400/30' },
  moderate: { label: 'Moderate', text: 'text-amber-300', bg: 'bg-amber-500/12', ring: 'ring-amber-400/30' },
  low: { label: 'Low', text: 'text-white/50', bg: 'bg-white/[0.06]', ring: 'ring-white/10' },
};

/** Signed OVR change, e.g. 2 -> "+2", 0 -> "±0", -1 -> "-1". */
export function formatOvrChange(n: number | null | undefined): string {
  if (!n) return '±0';
  return n > 0 ? `+${n}` : `${n}`;
}

/** Batting-rate style number: 0.346 -> ".346", 1.146 -> "1.146". */
export function fmtAvg(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return n.toFixed(3).replace(/^0\./, '.');
}

/** Decimal rate to percent, 0.133 -> "13.3%". */
export function fmtRate(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return `${(n * 100).toFixed(1)}%`;
}

export function fmt2(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return n.toFixed(2);
}

export function fmt1(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return n.toFixed(1);
}

export function fmtInt(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return String(Math.round(n));
}

/** ISO date -> "Jul 7". */
export function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return 'recently';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Canonical "Biggest Movers This RU" selection — shared by the home page
 * and the predictions page free preview so both always show identical cards.
 *
 * Rules (per product spec):
 *  - Only cards that are NOT currently gold or diamond (those are paid plays)
 *  - Must have a positive projected change with high/medium confidence
 *  - Must have a card image
 *  - Sorted by exact projected gain (projectedOvrExact - ovr), largest first
 */
export function getBiggestMovers<T extends {
  rarity: string | null | undefined;
  likelyChange: number;
  imgSm: string | null | undefined;
  confidence: string | null | undefined;
  projectedOvrExact: number;
  projectedOvr: number;
  ovr: number;
}>(cards: T[], limit = 6): T[] {
  return cards
    .filter(
      (c) =>
        c.rarity !== 'gold' &&
        c.rarity !== 'diamond' &&
        c.likelyChange > 0 &&
        c.imgSm &&
        (c.confidence === 'high' || c.confidence === 'medium'),
    )
    .sort(
      (a, b) =>
        (b.projectedOvrExact ?? b.projectedOvr) - b.ovr -
        ((a.projectedOvrExact ?? a.projectedOvr) - a.ovr),
    )
    .slice(0, limit);
}
