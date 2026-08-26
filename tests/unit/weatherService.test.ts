import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getWeather, searchCities, WeatherServiceError } from '../../src/services/weatherService';
import type { City } from '../../src/types/weather';

const city: City = {
  id: '3448439',
  name: 'São Paulo',
  country: 'Brasil',
  admin1: 'São Paulo',
  latitude: -23.5505,
  longitude: -46.6333,
  timezone: 'America/Sao_Paulo',
};

function mockResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: async () => body,
  } as Response;
}

describe('weatherService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('searchCities', () => {
    it('retorna vazio para input vazio sem chamar fetch', async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal('fetch', fetchMock);

      await expect(searchCities('   ')).resolves.toEqual([]);

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('mapeia results para City[]', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        mockResponse({
          results: [
            {
              id: 3448439,
              name: 'São Paulo',
              country: 'Brasil',
              admin1: 'São Paulo',
              latitude: -23.5505,
              longitude: -46.6333,
              timezone: 'America/Sao_Paulo',
            },
          ],
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      await expect(searchCities('São Paulo')).resolves.toEqual([city]);
      expect(fetchMock).toHaveBeenCalledOnce();
      expect(fetchMock.mock.calls[0][0]).toContain('name=S%C3%A3o%20Paulo');
    });

    it('retorna vazio quando results está ausente', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({})));

      await expect(searchCities('Cidade desconhecida')).resolves.toEqual([]);
    });

    it('lança WeatherServiceError quando a resposta não é ok', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({}, false)));

      await expect(searchCities('São Paulo')).rejects.toBeInstanceOf(WeatherServiceError);
    });
  });

  describe('getWeather', () => {
    it('mapeia current e daily para cinco ForecastDay', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        mockResponse({
          current: {
            time: '2026-08-26T14:00',
            temperature_2m: 22,
            relative_humidity_2m: 68,
            wind_speed_10m: 14,
            surface_pressure: 1015,
            precipitation: 0.2,
            weather_code: 2,
            is_day: 1,
          },
          daily: {
            time: ['2026-08-26', '2026-08-27', '2026-08-28', '2026-08-29', '2026-08-30'],
            temperature_2m_min: [16, 15, 17, 14, 13],
            temperature_2m_max: [24, 25, 23, 21, 22],
            weather_code: [2, 0, 61, 3, 1],
            precipitation_probability_max: [20, 5, null, 30, 10],
          },
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const result = await getWeather(city);

      expect(result.city).toEqual(city);
      expect(result.currentWeather.temperature).toBe(22);
      expect(result.currentWeather.weatherDescription).toBe('Parcialmente nublado');
      expect(result.forecastDays).toHaveLength(5);
      expect(result.forecastDays[0]).toMatchObject({
        date: '2026-08-26',
        temperatureMin: 16,
        temperatureMax: 24,
        weatherCode: 2,
        precipitationProbability: 20,
      });
      expect(result.forecastDays[2].precipitationProbability).toBe(0);
      expect(result.unit).toBe('celsius');
    });

    it('lança WeatherServiceError quando o forecast responde com erro HTTP', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse({}, false)));

      await expect(getWeather(city)).rejects.toBeInstanceOf(WeatherServiceError);
    });

    it('lança WeatherServiceError quando ocorre falha de rede no forecast', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network failure')));

      await expect(getWeather(city)).rejects.toMatchObject({
        name: 'WeatherServiceError',
        message: 'Falha de rede.',
      });
    });

    it('lança WeatherServiceError quando o forecast excede o timeout', async () => {
      vi.useFakeTimers();
      vi.stubGlobal(
        'fetch',
        vi.fn((_: string, options?: RequestInit) => {
          return new Promise<Response>((_, reject) => {
            options?.signal?.addEventListener('abort', () => {
              const abortError = new DOMException('The operation was aborted.', 'AbortError');
              reject(abortError);
            });
          });
        }),
      );

      try {
        const request = getWeather(city);
        const rejection = expect(request).rejects.toMatchObject({
          name: 'WeatherServiceError',
          message: 'A requisição demorou demais.',
        });
        await vi.advanceTimersByTimeAsync(10_000);

        await rejection;
      } finally {
        vi.useRealTimers();
      }
    });

    it('usa null como fallback quando a temperatura atual está ausente', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          mockResponse({
            current: {
              time: '2026-08-26T14:00',
              relative_humidity_2m: 68,
              wind_speed_10m: 14,
              surface_pressure: 1015,
              precipitation: 0,
              weather_code: 0,
              is_day: 1,
            },
            daily: {
              time: ['2026-08-26'],
              temperature_2m_min: [16],
              temperature_2m_max: [24],
              weather_code: [0],
              precipitation_probability_max: [5],
            },
          }),
        ),
      );

      await expect(getWeather(city)).resolves.toMatchObject({
        currentWeather: { temperature: null },
      });
    });

    it.each([
      { current: null, daily: {} },
      { current: {}, daily: null },
    ])('lança WeatherServiceError quando current ou daily estão ausentes', async (body) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse(body)));

      await expect(getWeather(city)).rejects.toBeInstanceOf(WeatherServiceError);
    });
  });
});
