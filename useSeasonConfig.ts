import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'wouter';
import { Menu, Home as HomeIcon, LineChart, LogIn, LogOut, User, Crown, TrendingUp } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { UpgradeModal } from '@/components/UpgradeModal';
import { AuthModal } from '@/components/AuthModal';

export function HamburgerMenu({
  onRequestAuth,
}: {
  onRequestAuth?: (mode: 'login' | 'register') => void;
}) {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [showUpgrade, setShowUpgrade]     = useState(false);
  const [showAuth, setShowAuth]           = useState(false);
  const [authSuccessAction, setAuthAction] = useState<'upgrade' | 'predictions' | null>(null);

  const item =
    'cursor-pointer gap-2.5 text-sm text-white/75 focus:bg-white/[0.08] focus:text-white';

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Open menu"
          data-testid="button-menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/80 transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50"
        >
          <Menu className="h-5 w-5" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="start"
          sideOffset={10}
          className="w-56 border-white/10 bg-[#0a0e1a]/95 text-white shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          {/* ── Navigate ── */}
          <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
            Navigate
          </DropdownMenuLabel>
          <DropdownMenuItem className={item} onClick={() => navigate('/')} data-testid="menu-home">
            <HomeIcon className="h-4 w-4 text-sky-400" /> Home
          </DropdownMenuItem>
          <DropdownMenuItem
            className={item}
            onClick={() => {
              if (user) { navigate('/predictions'); }
              else { setAuthAction('predictions'); setShowAuth(true); }
            }}
            data-testid="menu-predictions"
          >
            <LineChart className="h-4 w-4 text-violet-400" /> Predictions
          </DropdownMenuItem>
          <DropdownMenuItem
            className={item}
            onClick={() => {
              if (user) { navigate('/tracker'); }
              else { setAuthAction('predictions'); setShowAuth(true); }
            }}
            data-testid="menu-tracker"
          >
            <TrendingUp className="h-4 w-4 text-emerald-400" /> Investment Tracker
          </DropdownMenuItem>
          <DropdownMenuItem
            className={item}
            onClick={() => {
              if (user) { setShowUpgrade(true); }
              else { setAuthAction('upgrade'); setShowAuth(true); }
            }}
            data-testid="menu-membership"
          >
            <Crown className="h-4 w-4 text-amber-400" /> Membership
          </DropdownMenuItem>

          {/* ── Account ── */}
          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuLabel className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
            Account
          </DropdownMenuLabel>

          {user ? (
            <>
              <DropdownMenuItem
                className={item}
                onClick={() => navigate('/account')}
                data-testid="menu-account"
              >
                <User className="h-4 w-4 text-emerald-400" /> Account Info
              </DropdownMenuItem>
              <DropdownMenuItem className={item} onClick={() => logout()} data-testid="menu-signout">
                <LogOut className="h-4 w-4 text-white/50" /> Sign out
              </DropdownMenuItem>
            </>
          ) : (
            <DropdownMenuItem
              className={item}
              onClick={() => onRequestAuth?.('login')}
              data-testid="menu-signin"
            >
              <LogIn className="h-4 w-4 text-sky-400" /> Sign in
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {showUpgrade && <UpgradeModal open={showUpgrade} onClose={() => setShowUpgrade(false)} />}

      {/* Auth-first flow — portalled to document.body so nav backdrop-blur can't trap it */}
      {showAuth && createPortal(
        <AuthModal
          initialMode="login"
          onClose={() => { setShowAuth(false); setAuthAction(null); }}
          onSuccess={() => {
            setShowAuth(false);
            if (authSuccessAction === 'upgrade') setShowUpgrade(true);
            else if (authSuccessAction === 'predictions') navigate('/predictions');
            setAuthAction(null);
          }}
        />,
        document.body
      )}
    </>
  );
}
