import { cn } from '@/lib/utils';
import badgeCommon from '@/assets/badge-common.png';
import badgeBronze from '@/assets/badge-bronze.png';
import badgeSilver from '@/assets/badge-silver.webp';
import badgeGold from '@/assets/badge-gold.png';
import badgeDiamond from '@/assets/badge-diamond.webp';

const BADGE_IMG: Record<string, string> = {
  common: badgeCommon,
  bronze: badgeBronze,
  silver: badgeSilver,
  gold: badgeGold,
  diamond: badgeDiamond,
};

/**
 * Renders the official MLB The Show rarity badge with the OVR number
 * overlaid at the centre. Badge image conveys rarity; number is white
 * with a heavy drop-shadow so it's readable on every badge colour.
 */
export function RarityBadge({
  rarity,
  ovr,
  size = 72,
  className,
}: {
  rarity: string;
  ovr: number;
  size?: number;
  className?: string;
}) {
  const badge = BADGE_IMG[rarity] ?? BADGE_IMG.common;
  const fontSize = Math.round(size * 0.34);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center select-none', className)}
      style={{ width: size, height: size }}
    >
      <img
        src={badge}
        alt={rarity}
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      <span
        className="relative z-10 font-black tabular-nums text-white"
        style={{
          fontSize,
          lineHeight: 1,
          textShadow: '0 1px 4px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.7)',
          /* Push number up inside each badge shape — diamond needs the same
             treatment as gold/silver; common is a plain circle so no offset. */
          marginTop: rarity === 'common' ? 0 : '-10%',
        }}
      >
        {ovr}
      </span>
    </div>
  );
}
