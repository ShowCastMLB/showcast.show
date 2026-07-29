import { memo, type ReactNode } from 'react';
import { Link } from 'wouter';
import { Lock } from 'lucide-react';
import type { RuCardSummary, RuAttrProjection } from '@workspace/api-client-react';
import { rarityFromOvr, RARITY_STYLES, fmtInt, type Rarity } from '@/lib/market';
import { cn } from '@/lib/utils';
import { StubIcon } from '@/components/StubIcon';
import { RarityBadge } from '@/components/RarityBadge';

// ── Attr table config ─────────────────────────────────────────────────────────

const HITTER_KEYS = ['conR', 'conL', 'powR', 'powL', 'vision', 'discipline', 'clutch'] as const;
const PITCHER_KEYS = ['k9L', 'k9R', 'h9R', 'h9L', 'bb9', 'pClutch', 'stamina'] as const;

const KEY_LABEL: Record<string, string> = {
  conR: 'Con R', conL: 'Con L', powR: 'Pow R', powL: 'Pow L',
  vision: 'Vision', discipline: 'Disc', clutch: 'Clutch',
  k9L: 'K/9 L', k9R: 'K/9 R', h9L: 'H/9 L', h9R: 'H/9 R', bb9: 'BB/9',
  pClutch: 'P.Clutch', stamina: 'Stamina',
};

// ── Attr projection mini-table ────────────────────────────────────────────────

const AttrTable = memo(function AttrTable({ attrProjections, isHitter }: { attrProjections: RuAttrProjection[]; isHitter: boolean }) {
  const keys = isHitter ? HITTER_KEYS : PITCHER_KEYS;
  const byKey: Record<string, RuAttrProjection> = {};
  for (const a of attrProjections) byKey[a.key] = a;
  const cols = keys.map((k) => ({ key: k, label: KEY_LABEL[k] ?? k, attr: byKey[k] ?? null }));
  if (cols.every((c) => !c.attr)) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-full border-separate border-spacing-0 text-center text-[10px]">
        <thead>
          <tr>
            <td className="py-0.5 pr-1 text-left text-[9px] font-semibold uppercase tracking-wide text-white/25">Stat</td>
            {cols.map((c) => (
              <td key={c.key} className="py-0.5 px-0.5 font-semibold text-white/35 leading-tight">{c.label}</td>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-0.5 pr-1 text-left text-[9px] font-semibold uppercase tracking-wide text-white/25">Curr</td>
            {cols.map((c) => (
              <td key={c.key} className="py-0.5 px-0.5 tabular-nums text-white/45">{c.attr ? c.attr.current : '—'}</td>
            ))}
          </tr>
          <tr>
            <td className="py-0.5 pr-1 text-left text-[9px] font-semibold uppercase tracking-wide text-white/25">Proj</td>
            {cols.map((c) => (
              <td key={c.key} className="py-0.5 px-0.5 tabular-nums font-semibold text-white/70">{c.attr ? c.attr.projected : '—'}</td>
            ))}
          </tr>
          <tr>
            <td className="pt-0.5 pr-1 text-left text-[9px] font-semibold uppercase tracking-wide text-white/25">Δ</td>
            {cols.map((c) => {
              const d = c.attr?.delta ?? 0;
              return (
                <td key={c.key} className="pt-0.5 px-0.5">
                  <span className={cn(
                    'inline-block min-w-[22px] rounded px-0.5 py-0.5 text-[9px] font-bold leading-none tabular-nums',
                    d > 0 ? 'bg-emerald-500/20 text-emerald-400' : d < 0 ? 'bg-rose-500/20 text-rose-400' : 'text-white/20',
                  )}>
                    {d > 0 ? `+${d}` : d !== 0 ? d : '—'}
                  </span>
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
});

// ── Locked projection placeholder ────────────────────────────────────────────

function LockedProjection() {
  return (
    <div className="flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04]" style={{ width: 76, height: 76 }}>
      <Lock className="h-5 w-5 text-white/25" />
    </div>
  );
}

// ── Card tile ─────────────────────────────────────────────────────────────────

// Extracted so the Link/div decision doesn't create a new component type on every render.
// Creating a component inside another component's render body causes React to unmount
// and remount the entire subtree on every parent re-render, which is a major perf killer.
function CardLink({ href, className, testId, children }: { href: string; className: string; testId: string; children: ReactNode }) {
  return <Link href={href} className={className} data-testid={testId}>{children}</Link>;
}
function CardDiv({ className, testId, children }: { className: string; testId: string; children: ReactNode }) {
  return <div className={className} data-testid={testId}>{children}</div>;
}

export const LiveSeriesCard = memo(function LiveSeriesCard({ card, hasAccess }: { card: RuCardSummary; hasAccess?: boolean }) {
  const rarity = rarityFromOvr(card.ovr) as Rarity;
  const projRarity = rarityFromOvr(card.projectedOvr) as Rarity;
  const { accent } = RARITY_STYLES[rarity];
  const crossing = rarity !== projRarity;
  const projRarityLabel = RARITY_STYLES[projRarity].label;

  const exactDelta = parseFloat((card.projectedOvrExact - card.ovr).toFixed(2));
  const profitUp = card.profitPerCard > 0;

  // Projected OVR colour: green up, red down, muted stable
  const projColor = card.likelyChange > 0 ? '#34d399' : card.likelyChange < 0 ? '#f87171' : '#94a3b8';
  void projColor; // kept for future use

  const tileClass = cn(
    'group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0d1017] transition-all duration-300',
    hasAccess !== false
      ? 'hover:-translate-y-0.5 hover:border-white/12 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 cursor-pointer'
      : 'cursor-default',
  );

  const inner = (
    <>
      {/* Rarity top accent line */}
      <div className="h-[2px] w-full" style={{
        background: `linear-gradient(90deg, transparent 5%, ${accent} 35%, ${accent} 65%, transparent 95%)`
      }} />

      {/* Card art */}
      <div className="relative flex items-end justify-center overflow-hidden"
        style={{ background: `radial-gradient(100% 80% at 50% 10%, ${accent}28 0%, ${accent}08 50%, transparent 80%)`, minHeight: 190 }}>

        {/* Going [Rarity] badge — only for subscribers on tier-crossing cards */}
        {hasAccess && crossing && (
          <span className="absolute left-2.5 top-2.5 z-20 rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider backdrop-blur-sm"
            style={{ borderColor: `${RARITY_STYLES[projRarity].accent}55`, backgroundColor: `${RARITY_STYLES[projRarity].accent}18`, color: RARITY_STYLES[projRarity].accent }}>
            {card.likelyChange > 0 ? '↑' : '↓'} Going {projRarityLabel}
          </span>
        )}

        {/* OVR change badge top-right — locked for free users */}
        {hasAccess && (
          <span className={cn(
            'absolute right-2.5 top-2.5 z-20 rounded-full border px-2 py-0.5 text-xs font-black backdrop-blur-sm',
            card.likelyChange > 0 ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
              : card.likelyChange < 0 ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
              : 'border-white/10 bg-white/5 text-white/30',
          )}>
            {card.likelyChange > 0 ? `+${card.likelyChange}` : card.likelyChange !== 0 ? card.likelyChange : '±0'}
          </span>
        )}

        <img src={card.imgSm} alt={card.name} loading="lazy"
          className="relative z-10 h-[190px] w-auto object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.7)] transition-transform duration-300 group-hover:scale-[1.03]" />
      </div>

      {/* Content */}
      <div className="flex flex-col gap-3 p-4">
        {/* Player name + position/team */}
        <div>
          <h3 className="truncate text-[17px] font-black leading-tight" style={{ color: accent }}>{card.name}</h3>
          <p className="mt-0.5 truncate text-xs text-white/40">
            {[card.position, card.team].filter(Boolean).join(' · ')}
          </p>
        </div>

        {/* Current → Projected OVR — rarity badges with OVR overlay */}
        <div className="flex items-center justify-around rounded-xl border border-white/[0.05] bg-[#111827] px-3 py-2.5">
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Current</span>
            <RarityBadge rarity={rarity} ovr={card.ovr} size={76} />
          </div>
          <span className="text-xl text-white/20">→</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Projected</span>
            {hasAccess ? (
              <RarityBadge rarity={projRarity} ovr={card.projectedOvr} size={76} />
            ) : (
              <LockedProjection />
            )}
          </div>
        </div>

        {/* ROI + attr — locked for free users */}
        {hasAccess ? (
          <>
            <div className="flex items-center gap-2">
              <span className={cn(
                'rounded-full px-3 py-1 text-sm font-bold ring-1',
                profitUp ? 'bg-emerald-500/12 text-emerald-400 ring-emerald-400/25' : 'bg-rose-500/10 text-rose-400 ring-rose-400/20',
              )}>
                ROI: {card.roiPct}%
              </span>
              <span className={cn(
                'rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-sm font-bold tabular-nums',
                exactDelta > 0 ? 'text-emerald-400' : exactDelta < 0 ? 'text-rose-400' : 'text-white/30',
              )}>
                {exactDelta > 0 ? '+' : ''}{exactDelta.toFixed(2)}
              </span>
              {(card.sellNow > 0 || card.buyNow > 0) && (
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-white/35 tabular-nums">
                  <StubIcon size={12} /> {fmtInt(card.sellNow > 0 ? card.sellNow : card.buyNow)}
                </span>
              )}
            </div>
            {card.attrProjections && card.attrProjections.length > 0 && (
              <div className="border-t border-white/[0.04] pt-3">
                <AttrTable attrProjections={card.attrProjections} isHitter={card.isHitter} />
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-violet-500/15 bg-violet-500/[0.04] py-3">
            <Lock className="h-3.5 w-3.5 text-violet-400/50" />
            <span className="text-[12px] font-semibold text-violet-400/50">Unlock to see projection</span>
          </div>
        )}
      </div>
    </>
  );

  if (hasAccess !== false) {
    return <CardLink href={`/card/${card.uuid}`} className={tileClass} testId={`card-${card.uuid}`}>{inner}</CardLink>;
  }
  return <CardDiv className={tileClass} testId={`card-${card.uuid}`}>{inner}</CardDiv>;
});
