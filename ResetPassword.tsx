import { useState, useEffect } from 'react';

export interface SeasonConfig {
  gameYear: number;   // 26
  fullYear: number;   // 2026
  gameTitle: string;  // "MLB The Show 26"
  shortTitle: string; // "The Show 26"
}

const DEFAULT: SeasonConfig = {
  gameYear: 26,
  fullYear: 2026,
  gameTitle: 'MLB The Show 26',
  shortTitle: 'The Show 26',
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const API_BASE = BASE.replace(/\/[^/]+$/, '');

let _cached: SeasonConfig | null = null;

export function useSeasonConfig(): SeasonConfig {
  const [config, setConfig] = useState<SeasonConfig>(_cached ?? DEFAULT);

  useEffect(() => {
    if (_cached) { setConfig(_cached); return; }
    fetch(`${API_BASE}/api/season`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.gameTitle) {
          _cached = data as SeasonConfig;
          setConfig(_cached);
        }
      })
      .catch(() => {/* use default */});
  }, []);

  return config;
}
