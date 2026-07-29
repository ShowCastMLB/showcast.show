import { cn } from '@/lib/utils';
import stubsLogo from '@/assets/stubs.png';

/**
 * Stubs currency mark — the in-game marketplace currency for MLB The Show.
 * Uses the official stubs coin logo so prices read as "stubs".
 */
export function StubIcon({ size = 12, className }: { size?: number; className?: string }) {
  return (
    <img
      src={stubsLogo}
      width={size}
      height={size}
      alt="stubs"
      className={cn('inline-block shrink-0 rounded-full align-[-0.18em]', className)}
    />
  );
}
