import { describe, expect, it } from 'vitest';
import { getWeatherIcon, getWeatherInfo, getWeatherLabel } from '../../src/lib/weatherCodes';

describe('weatherCodes', () => {
  it('mapeia um código conhecido para rótulo e ícone', () => {
    expect(getWeatherInfo(0)).toEqual({ label: 'Céu limpo', icon: '☀️' });
    expect(getWeatherLabel(95)).toBe('Trovoadas');
    expect(getWeatherIcon(95)).toBe('⛈️');
  });

  it('retorna fallback para código desconhecido', () => {
    expect(getWeatherInfo(123456)).toEqual({
      label: 'Condição desconhecida',
      icon: '🌡️',
    });
  });
});
