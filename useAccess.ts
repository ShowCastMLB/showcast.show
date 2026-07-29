/**
 * UpgradeModal — rendered via React Portal directly on document.body so
 * position:fixed is never trapped by a parent transform/overflow.
 *
 * Flow:
 *  1. Paywall shows immediately (no auth gate on open).
 *  2. Click "Get Access" → if not signed in, AuthModal appears first.
 *  3. After sign-in/register, pendingCheckout flag auto-fires Stripe checkout.
 */
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAccess, type PlanType } from '@/hooks/useAccess';
import { AuthModal } from '@/components/AuthModal';
import badgeDiamond from '@/assets/badge-diamond.webp';
import badgeGold    from '@/assets/badge-gold.png';
import badgeCommon  from '@/assets/badge-common.png';

const TOKEN_KEY = 'ru_auth_token';
const BASE      = import.meta.env.BASE_URL.replace(/\/$/, '');
const API_BASE  = BASE.replace(/\/[^/]+$/, '');

interface PlanPrice {
  id: string;
  unitAmount: number;
  currency: string;
  recurring: { interval: string } | null;
}
interface Plan { priceId: string; isMonthly: boolean; unitAmount: number }

function currentTier(planType: PlanType): 'free' | 'monthly' | 'season' {
  if (planType === 'free') return 'free';
  if (planType === 'monthly') return 'monthly';
  return 'season';
}

export function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const { planType } = useAccess();

  const [showAuth, setShowAuth]         = useState(false);
  const [pendingCheckout, setPending]   = useState(false);
  const [plans, setPlans]               = useState<{ monthly: Plan | null; seasonPass: Plan | null }>({
    monthly:    { priceId: 'price_1TveMCCTvO22xZMoKlN2KphG', isMonthly: true,  unitAmount: 399  },
    seasonPass: { priceId: 'price_1TveMCCTvO22xZMoWSPJGhLJ', isMonthly: false, unitAmount: 1999 },
  });
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selected, setSelected]         = useState<'free' | 'monthly' | 'season'>('season');
  const [checkingOut, setCheckingOut]   = useState(false);
  const [error, setError]               = useState<string | null>(null);

  // iOS-safe body scroll lock
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top      = `-${scrollY}px`;
    document.body.style.width    = '100%';
    return () => {
      document.body.style.position = '';
      document.body.style.top      = '';
      document.body.style.width    = '';
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  // Canonical price IDs — update here if prices change in Stripe.
  const GOLD_PRICE_ID    = 'price_1TveMCCTvO22xZMoKlN2KphG'; // $3.99 / mo  (live)
  const DIAMOND_PRICE_ID = 'price_1TveMCCTvO22xZMoWSPJGhLJ'; // $19.99 one-time (live)

  // Fetch plan prices when modal opens; fall back to canonical IDs/amounts.
  useEffect(() => {
    if (!open) return;
    setLoadingPlans(true);
    fetch(`${API_BASE}/api/stripe/products`)
      .then((r) => r.ok ? r.json() : { data: [] })
      .then((body) => {
        const all: PlanPrice[] = (body.data ?? []).flatMap((p: any) => p.prices ?? []);
        // Only update a slot if Stripe returns our exact canonical price ID.
        // If it's missing (not yet synced / inactive), keep the hardcoded initial value.
        const monthly    = all.find((p) => p.id === GOLD_PRICE_ID);
        const seasonPass = all.find((p) => p.id === DIAMOND_PRICE_ID);
        setPlans((prev) => ({
          monthly:    monthly    ? { priceId: monthly.id,    isMonthly: true,  unitAmount: monthly.unitAmount }    : prev.monthly,
          seasonPass: seasonPass ? { priceId: seasonPass.id, isMonthly: false, unitAmount: seasonPass.unitAmount } : prev.seasonPass,
        }));
      })
      .catch(() => { /* keep hardcoded initial values */ })
      .finally(() => setLoadingPlans(false));
  }, [open]);

  // After sign-in completes, auto-proceed to Stripe if user clicked Pay
  useEffect(() => {
    if (user && pendingCheckout) {
      setPending(false);
      void runCheckout();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pendingCheckout]);

  const activePlan = selected === 'monthly' ? plans.monthly : plans.seasonPass;

  async function runCheckout() {
    if (!activePlan) return;
    setCheckingOut(true); setError(null);
    try {
      const token  = localStorage.getItem(TOKEN_KEY);
      const origin = window.location.origin;
      const res    = await fetch(`${API_BASE}/api/stripe/checkout`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({
          priceId:    activePlan.priceId,
          successUrl: `${origin}${BASE}/?checkout=success`,
          cancelUrl:  `${origin}${BASE}/`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Checkout failed');
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCheckingOut(false);
    }
  }

  const handleUnlock = () => {
    if (!user) {
      setPending(true);   // remember to checkout after sign-in
      setShowAuth(true);
      return;
    }
    void runCheckout();
  };

  if (!open) return null;

  const monthlyAmt  = plans.monthly?.unitAmount   ?? 399;
  const seasonAmt   = plans.seasonPass?.unitAmount ?? 1999;
  const monthlyFmt  = `$${(monthlyAmt  / 100).toFixed(2)}`;
  const seasonFmt   = `$${(seasonAmt   / 100).toFixed(2)}`;
  // Savings vs paying monthly for 12 months (full season).
  const savingsPct  = Math.max(0, Math.round((1 - seasonAmt / (monthlyAmt * 12)) * 100));
  const userTier    = currentTier(planType);

  const FREE_FEATURES    = [
    '6 biggest movers per roster update (auto-rotates)',
    'Track Record — see how accurate past predictions were',
  ];
  const DIAMOND_FEATURES = [
    'Full projection grid — every card, every RU drop',
    'Silver → Gold and Gold → Diamond candidates ranked by ROI',
    'Full Track Record — every RU\'s predictions vs actuals',
    `${savingsPct}% cheaper than paying month-to-month`,
    'Valid for the full 2026 The Show season · resets with The Show 27',
  ];
  const GOLD_FEATURES = [
    'Full projection grid — every card, every RU drop',
    'Silver → Gold and Gold → Diamond candidates ranked by ROI',
    'Full Track Record — every RU\'s predictions vs actuals',
    'Cancel anytime · active across future The Show seasons',
  ];
  const features = selected === 'free' ? FREE_FEATURES : selected === 'season' ? DIAMOND_FEATURES : GOLD_FEATURES;
  const BADGE    = { common: badgeCommon, gold: badgeGold, diamond: badgeDiamond } as const;

  function CurrentBadge() {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-400">
        Current
      </span>
    );
  }

  const modal = (
    <>
      {/* Backdrop — clicks close the modal */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        style={{ zIndex: 9998 }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card — centered via transform, portal-rendered so no parent can trap it */}
      <div
        className="fixed w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#06090f] shadow-2xl"
        style={{
          zIndex:    9999,
          top:       '50%',
          left:      '50%',
          transform: 'translate(-50%, -50%)',
          maxHeight: '90dvh',
        }}
      >
        {/* Diamond shimmer top edge */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-white/30 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-[18px] font-black uppercase tracking-tight text-white">Unlock Full Scouting Report</h2>
          <p className="mt-0.5 text-[12px] leading-snug text-white/45">
            Every projected OVR, rarity flip, and ROI score — before the market reacts.
          </p>
        </div>

        {/* Three plan cards */}
        <div className="grid grid-cols-3 gap-2 px-5 pb-1">

          {/* COMMON */}
          <button
            onClick={() => setSelected('free')}
            className={`relative flex flex-col items-start overflow-hidden rounded-xl border p-2.5 text-left transition-all ${
              selected === 'free'
                ? 'border-white/30 bg-white/[0.05] ring-1 ring-white/20'
                : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
            }`}
          >
            <img src={BADGE.common} aria-hidden className="pointer-events-none absolute -right-2 -bottom-2 h-14 w-14 select-none object-contain opacity-[0.07]" />
            <div className="mb-1.5 flex items-center gap-1">
              <img src={BADGE.common} alt="" className="h-3 w-3 object-contain" />
              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-white/40">Common</span>
            </div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-[18px] font-black leading-none text-white">Free</span>
            </div>
            <p className="mt-1 text-[9px] leading-tight text-white/30">6 movers per RU</p>
            <div className="mt-1.5">
              {userTier === 'free' ? <CurrentBadge /> : selected === 'free' && <CheckCircle2 className="h-3 w-3 text-white/40" />}
            </div>
          </button>

          {/* GOLD */}
          <button
            onClick={() => setSelected('monthly')}
            className={`relative flex flex-col items-start overflow-hidden rounded-xl border p-2.5 text-left transition-all ${
              selected === 'monthly'
                ? 'border-amber-400/60 bg-amber-500/[0.08] ring-1 ring-amber-400/30'
                : 'border-white/[0.07] bg-white/[0.02] hover:border-amber-400/25 hover:bg-white/[0.04]'
            }`}
          >
            <img src={BADGE.gold} aria-hidden className="pointer-events-none absolute -right-2 -bottom-2 h-14 w-14 select-none object-contain opacity-[0.07]" />
            <div className="mb-1.5 flex items-center gap-1">
              <img src={BADGE.gold} alt="" className="h-3 w-3 object-contain" />
              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-amber-400">Gold</span>
            </div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-[18px] font-black leading-none text-white">{monthlyFmt}</span>
              <span className="text-[9px] text-white/30">/mo</span>
            </div>
            <div className="mt-1.5">
              {userTier === 'monthly' ? <CurrentBadge /> : selected === 'monthly' && <CheckCircle2 className="h-3 w-3 text-amber-400" />}
            </div>
          </button>

          {/* DIAMOND */}
          <button
            onClick={() => setSelected('season')}
            className={`relative flex flex-col items-start overflow-hidden rounded-xl border p-2.5 text-left transition-all ${
              selected === 'season'
                ? 'border-sky-400/60 bg-sky-500/[0.07] ring-1 ring-sky-400/30'
                : 'border-white/[0.07] bg-white/[0.02] hover:border-sky-400/25 hover:bg-white/[0.04]'
            }`}
          >
            <div className="absolute -top-px right-1.5 rounded-b-md bg-gradient-to-r from-sky-500 to-indigo-500 px-1.5 py-[2px] text-[7px] font-black uppercase tracking-wider text-white">
              Best
            </div>
            <img src={BADGE.diamond} aria-hidden className="pointer-events-none absolute -right-2 -bottom-2 h-14 w-14 select-none object-contain opacity-[0.07]" />
            <div className="mb-1.5 flex items-center gap-1 pt-2">
              <img src={BADGE.diamond} alt="" className="h-3 w-3 object-contain" />
              <span className="text-[8px] font-black uppercase tracking-[0.15em] text-sky-300">Diamond</span>
            </div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-[18px] font-black leading-none text-white">{seasonFmt}</span>
            </div>
            <p className="mt-0.5 text-[9px] text-emerald-400">−{savingsPct}% vs monthly</p>
            <div className="mt-1.5">
              {userTier === 'season' ? <CurrentBadge /> : selected === 'season' && <CheckCircle2 className="h-3 w-3 text-sky-400" />}
            </div>
          </button>
        </div>

        {/* Feature list */}
        <div className="mx-5 mt-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-3">
          <p className="mb-2 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-white/25">
            <img
              src={selected === 'season' ? BADGE.diamond : selected === 'monthly' ? BADGE.gold : BADGE.common}
              alt="" className="h-3 w-3 object-contain"
            />
            {selected === 'season' ? 'Diamond' : selected === 'monthly' ? 'Gold' : 'Common'} access includes
          </p>
          <div className="space-y-1.5">
            {features.map((f) => (
              <div key={f} className="flex items-start gap-2">
                <div className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 rounded-sm text-center text-[8px] font-black leading-[14px] ${
                  selected === 'season'  ? 'bg-sky-500/20 text-sky-300'
                  : selected === 'monthly' ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-white/10 text-white/40'
                }`}>✓</div>
                <p className="text-[11px] leading-snug text-white/60">{f}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="px-5 pb-5 pt-3">
          {error && <p className="mb-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">{error}</p>}

          {selected === 'free' ? (
            <div className="flex flex-col items-center gap-2">
              <p className="text-[12px] text-white/30">You're on the free plan. Pick Gold or Diamond above to unlock everything.</p>
              <div className="flex w-full gap-2">
                <button
                  onClick={() => setSelected('monthly')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/[0.08] px-3 py-2.5 text-[11px] font-black uppercase tracking-wide text-amber-400 transition hover:bg-amber-500/[0.14]"
                >
                  <img src={BADGE.gold} alt="" className="h-4 w-4 object-contain" /> Gold — {monthlyFmt}/mo
                </button>
                <button
                  onClick={() => setSelected('season')}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sky-400/30 bg-sky-500/[0.07] px-3 py-2.5 text-[11px] font-black uppercase tracking-wide text-sky-300 transition hover:bg-sky-500/[0.12]"
                >
                  <img src={BADGE.diamond} alt="" className="h-4 w-4 object-contain" /> Diamond — {seasonFmt}
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={handleUnlock}
                disabled={checkingOut || loadingPlans || (!!user && !activePlan)}
                className={`flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 text-[13px] font-black uppercase tracking-wide transition disabled:opacity-50 ${
                  selected === 'season'
                    ? 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white shadow-lg shadow-sky-900/30'
                    : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black shadow-lg shadow-amber-900/20'
                }`}
              >
                {checkingOut ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Redirecting…</>
                ) : loadingPlans ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Loading…</>
                ) : selected === 'season' ? (
                  <><img src={BADGE.diamond} alt="" className="h-5 w-5 object-contain" /> Get Diamond Access — {seasonFmt}</>
                ) : (
                  <><img src={BADGE.gold} alt="" className="h-5 w-5 object-contain" /> Get Gold Access — {monthlyFmt}/mo</>
                )}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-white/20">
                {selected === 'season'
                  ? 'One-time · No subscription · Resets with MLB The Show 27'
                  : 'Billed monthly · Cancel anytime · Active across future seasons'}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Auth modal — appears after clicking Pay when not signed in */}
      {showAuth && (
        <AuthModal
          initialMode="register"
          onClose={() => {
            setShowAuth(false);
            if (!user) setPending(false); // cancelled without signing in
          }}
        />
      )}
    </>
  );

  return createPortal(modal, document.body);
}
