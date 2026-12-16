import React, { useEffect, useState } from 'react';
import { WeatherConfig } from '../../types';
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from 'lucide-react';
import { useNow } from '../../hooks/useNow';

const CACHE_KEY = 'canvas_newtab_weather_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedWeather {
  location: string;
  units: string;
  fetchedAt: number;
  temp: number;
  feelsLike: number;
  code: number;
}

interface WeatherState {
  temp: number | null;
  feelsLike: number | null;
  code: number | null;
  loading: boolean;
  failed: boolean;
}

const isExtensionStorage = () => typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);

const readCache = async (): Promise<CachedWeather | null> => {
  try {
    if (isExtensionStorage()) {
      const result = await chrome.storage.local.get(CACHE_KEY);
      return (result[CACHE_KEY] as CachedWeather) || null;
    }
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedWeather) : null;
  } catch {
    return null;
  }
};

const writeCache = (value: CachedWeather) => {
  try {
    if (isExtensionStorage()) {
      void chrome.storage.local.set({ [CACHE_KEY]: value });
    } else {
      localStorage.setItem(CACHE_KEY, JSON.stringify(value));
    }
  } catch {
    /* storage may be full — weather cache is optional */
  }
};

const describe = (code: number | null): string => {
  if (code === null) return '—';
  if (code === 0) return 'Clear';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Cloudy';
};

const iconFor = (code: number | null) => {
  if (code === null) return Cloud;
  if (code === 0) return Sun;
  if (code <= 2) return CloudSun;
  if (code === 3) return Cloud;
  if (code === 45 || code === 48) return CloudFog;
  if (code >= 51 && code <= 57) return CloudDrizzle;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnow;
  if (code >= 95) return CloudLightning;
  return Cloud;
};

export const WeatherWidget: React.FC<{ config: WeatherConfig }> = ({ config }) => {
  const now = useNow(60000);
  const [state, setState] = useState<WeatherState>({
    temp: null,
    feelsLike: null,
    code: null,
    loading: true,
    failed: false,
  });

  const { location, units } = config;

  useEffect(() => {
    let alive = true;

    const load = async () => {
      const cached = await readCache();
      if (!alive) return;

      if (cached && cached.location === location && cached.units === units) {
        setState({
          temp: cached.temp,
          feelsLike: cached.feelsLike,
          code: cached.code,
          loading: Date.now() - cached.fetchedAt > CACHE_TTL_MS,
          failed: false,
        });
        if (Date.now() - cached.fetchedAt <= CACHE_TTL_MS) return;
      }

      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`
        );
        const geo = await geoRes.json();
        const place = geo?.results?.[0];
        if (!place) throw new Error(`Unknown location: ${location}`);

        const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
        const forecastRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,weather_code&temperature_unit=${temperatureUnit}&timezone=auto`
        );
        const forecast = await forecastRes.json();
        const current = forecast?.current;
        if (!current) throw new Error('Empty forecast');

        const fresh: CachedWeather = {
          location,
          units,
          fetchedAt: Date.now(),
          temp: Math.round(current.temperature_2m),
          feelsLike: Math.round(current.apparent_temperature),
          code: current.weather_code,
        };
        writeCache(fresh);
        if (!alive) return;
        setState({
          temp: fresh.temp,
          feelsLike: fresh.feelsLike,
          code: fresh.code,
          loading: false,
          failed: false,
        });
      } catch (error) {
        console.warn('[Weather] using fallback data:', error);
        if (!alive) return;
        setState((prev) => ({ ...prev, loading: false, failed: prev.temp === null }));
      }
    };

    void load();
    return () => {
      alive = false;
    };
  }, [location, units, Math.floor(now / CACHE_TTL_MS)]);

  const Icon = iconFor(state.code);
  const unitLabel = units === 'imperial' ? 'F' : 'C';

  return (
    <div className="flex items-center justify-between h-full w-full p-4 text-white select-none">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/20 shrink-0">
          <Icon className={`w-7 h-7 ${state.code === 0 ? 'animate-spin-slow' : ''}`} />
        </div>
        <div className="min-w-0">
          <div className="text-3xl font-bold tracking-tight tabular-nums">
            {state.temp === null ? (
              <span className="text-white/40">--°</span>
            ) : (
              `${state.temp}°${unitLabel}`
            )}
          </div>
          <div className="text-xs font-medium text-white/70 uppercase tracking-wider truncate">
            {location}
          </div>
        </div>
      </div>
      <div className="text-right shrink-0 pl-3">
        <div className="text-sm font-semibold text-white/90">
          {state.loading && state.temp === null ? 'Loading…' : state.failed ? 'Offline' : describe(state.code)}
        </div>
        <div className="text-xs text-white/60">
          {state.feelsLike !== null ? `Feels like ${state.feelsLike}°` : ' '}
        </div>
      </div>
    </div>
  );
};
