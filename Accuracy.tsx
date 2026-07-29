import { useState, useEffect } from 'react';

const TOKEN_KEY = 'ru_auth_token';
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const API_BASE = BASE.replace(/\/[^/]+$/, '');

export type PlanType = 'free' | 'monthly' | 'season_pass' | 'admin';

export interface AccessState {
  hasAccess: boolean;
  planType: PlanType;
  loading: boolean;
  refetch: () => void;
}

export function useAccess(): AccessState {
  const [hasAccess, setHasAccess] = useState(false);
  const [planType, setPlanType] = useState<PlanType>('free');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refetch = () => setTick((t) => t + 1);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setHasAccess(false); setPlanType('free'); setLoading(false); return; }

    setLoading(true);
    fetch(`${API_BASE}/api/stripe/access`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.ok ? r.json() : { hasAccess: false, planType: 'free' })
      .then((data) => {
        setHasAccess(data.hasAccess ?? false);
        setPlanType(data.planType ?? 'free');
      })
      .catch(() => { setHasAccess(false); setPlanType('free'); })
      .finally(() => setLoading(false));
  }, [tick]);

  return { hasAccess, planType, loading, refetch };
}
