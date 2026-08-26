import { useRef, useState } from 'react';
import { getWeather, searchCities, WeatherServiceError } from '../services/weatherService';
import type { City, WeatherData } from '../types/weather';

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error' | 'empty';

export interface UseWeatherResult {
  status: WeatherStatus;
  data: WeatherData | null;
  cities: City[];
  error: string | null;
  query: string;
  search: (name: string) => Promise<void>;
  selectCity: (city: City) => Promise<void>;
  retry: () => Promise<void>;
}

type LastOperation = { type: 'search'; name: string } | { type: 'weather'; city: City };

export function useWeather(): UseWeatherResult {
  const [status, setStatus] = useState<WeatherStatus>('idle');
  const [data, setData] = useState<WeatherData | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const lastOperation = useRef<LastOperation | null>(null);

  async function loadWeather(city: City): Promise<void> {
    lastOperation.current = { type: 'weather', city };
    setStatus('loading');
    setError(null);

    try {
      const weather = await getWeather(city);
      setData(weather);
      setStatus('success');
    } catch (reason) {
      setStatus('error');
      setError(toMessage(reason));
    }
  }

  async function search(name: string): Promise<void> {
    const normalizedName = name.trim();
    setQuery(normalizedName);

    if (!normalizedName) {
      lastOperation.current = null;
      setCities([]);
      setData(null);
      setError(null);
      setStatus('idle');
      return;
    }

    lastOperation.current = { type: 'search', name: normalizedName };
    setStatus('loading');
    setError(null);
    setCities([]);

    try {
      const results = await searchCities(normalizedName);
      setCities(results);

      if (results.length === 0) {
        setData(null);
        setStatus('empty');
        return;
      }

      await loadWeather(results[0]);
    } catch (reason) {
      setStatus('error');
      setError(toMessage(reason));
    }
  }

  async function selectCity(city: City): Promise<void> {
    await loadWeather(city);
  }

  async function retry(): Promise<void> {
    const operation = lastOperation.current;
    if (!operation) {
      return;
    }

    if (operation.type === 'search') {
      await search(operation.name);
      return;
    }

    await loadWeather(operation.city);
  }

  return { status, data, cities, error, query, search, selectCity, retry };
}

function toMessage(reason: unknown): string {
  if (reason instanceof WeatherServiceError) {
    return reason.message;
  }

  return 'Algo deu errado. Tente novamente.';
}
