import { type ReactNode, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Gate a route behind authentication.
 * - Loading: show a spinner
 * - Unauthenticated: redirect to home with ?signin=1 so the auth modal auto-opens
 * - Authenticated: render children
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      setLocation('/');
    }
  }, [loading, user, setLocation]);

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#080a0f] text-white/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!user) {
    // Redirecting — show nothing while navigation happens
    return null;
  }

  return <>{children}</>;
}
