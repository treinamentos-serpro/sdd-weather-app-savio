import { getWeatherLabel } from '../lib/weatherCodes';
import type { City, CurrentWeather, ForecastDay, WeatherData } from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 10_000;

export class WeatherServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherServiceError';
  }
}

export async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, { signal: controller.signal });
  } catch (error) {
    if (isAbortError(error)) {
      throw new WeatherServiceError('A requisição demorou demais.');
    }

    throw new WeatherServiceError('Falha de rede.');
  } finally {
    clearTimeout(timeoutId);
  }
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

interface GeocodingResult {
  id?: number | null;
  name?: string | null;
  country?: string | null;
  admin1?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new WeatherServiceError('Resposta inválida do serviço. Tente novamente.');
  }
}

interface ForecastResponse {
  current?: {
    time?: string | null;
    temperature_2m?: number | null;
    relative_humidity_2m?: number | null;
    wind_speed_10m?: number | null;
    surface_pressure?: number | null;
    precipitation?: number | null;
    weather_code?: number | null;
    is_day?: number | null;
  };
  daily?: {
    time?: (string | null)[];
    temperature_2m_min?: (number | null)[];
    temperature_2m_max?: (number | null)[];
    weather_code?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
  };
}

function safeNumber(value: number | null | undefined, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function safeOptionalNumber(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function searchCities(name: string): Promise<City[]> {
  const query = name.trim();
  if (!query) {
    return [];
  }

  const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=pt&format=json`;
  const response = await fetchWithTimeout(url);

  if (!response.ok) {
    throw new WeatherServiceError('Não foi possível buscar a cidade. Tente novamente.');
  }

  const data = await readJson<GeocodingResponse>(response);
  if (!Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((result) => ({
    id: result.id == null ? '' : String(result.id),
    name: result.name ?? '—',
    country: result.country ?? '',
    admin1: result.admin1 ?? undefined,
    latitude: safeNumber(result.latitude),
    longitude: safeNumber(result.longitude),
    timezone: result.timezone,
  }));
}

function mapCurrentWeather(current: NonNullable<ForecastResponse['current']>): CurrentWeather {
  return {
    time: current.time ?? '',
    temperature: safeOptionalNumber(current.temperature_2m),
    weatherCode: safeNumber(current.weather_code, -1),
    weatherDescription: getWeatherLabel(safeNumber(current.weather_code, -1)),
    isDay: safeNumber(current.is_day),
    humidity: safeNumber(current.relative_humidity_2m),
    windSpeed: safeNumber(current.wind_speed_10m),
    precipitation: safeNumber(current.precipitation),
    pressure: safeNumber(current.surface_pressure),
  };
}

function mapForecastDays(daily: NonNullable<ForecastResponse['daily']>): ForecastDay[] {
  return (daily.time ?? []).slice(0, 5).map((date, index) => {
    const weatherCode = safeNumber(daily.weather_code?.[index], -1);

    return {
      date: date ?? '',
      temperatureMin: safeNumber(daily.temperature_2m_min?.[index]),
      temperatureMax: safeNumber(daily.temperature_2m_max?.[index]),
      weatherCode,
      weatherDescription: getWeatherLabel(weatherCode),
      precipitationProbability: safeNumber(daily.precipitation_probability_max?.[index]),
    };
  });
}

export async function getWeather(city: City): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current:
      'temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure,precipitation,weather_code,is_day',
    daily: 'temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max',
    forecast_days: '5',
    timezone: 'auto',
  });

  const response = await fetchWithTimeout(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new WeatherServiceError('Não foi possível carregar o clima. Tente novamente.');
  }

  const data = await readJson<ForecastResponse>(response);
  if (!data.current || !data.daily) {
    throw new WeatherServiceError('Resposta de clima incompleta. Tente novamente.');
  }

  return {
    city,
    currentWeather: mapCurrentWeather(data.current),
    forecastDays: mapForecastDays(data.daily),
    unit: 'celsius',
  };
}
