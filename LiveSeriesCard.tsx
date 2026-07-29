import logoUrl from '@/assets/showcast-logo.png';
import { cn } from '@/lib/utils';

/**
 * SHOWCAST brand mark — rendered with a layered purple/blue glow
 * so it pops on any dark surface.
 */
export function ShowcastLogo({
  className = '',
  alt = 'SHOWCAST — MLB The Show 26 Roster Update Predictor',
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      {/* ambient glow layer — wide soft bloom */}
      <div
        className="absolute inset-0 scale-110 rounded-2xl blur-2xl"
        style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(109,40,217,0.55) 0%, rgba(59,130,246,0.30) 55%, transparent 80%)' }}
        aria-hidden="true"
      />
      {/* tight inner halo */}
      <div
        className="absolute inset-0 scale-105 rounded-xl blur-md"
        style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(139,92,246,0.45) 0%, rgba(96,165,250,0.20) 50%, transparent 75%)' }}
        aria-hidden="true"
      />
      <img
        src={logoUrl}
        alt={alt}
        draggable={false}
        className="relative w-full object-contain"
        style={{
          filter:
            'drop-shadow(0 0 18px rgba(139,92,246,0.80)) drop-shadow(0 0 6px rgba(96,165,250,0.60))',
        }}
      />
    </div>
  );
}
