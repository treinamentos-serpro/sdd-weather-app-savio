import type { Unit } from '../types/weather';

export function toFahrenheit(celsius: number): number {
  return celsius * (9 / 5) + 32;
}

export function convertTemperature(celsius: number | null | undefined, unit: Unit): number {
  if (celsius == null) return Number.NaN;
  return unit === 'fahrenheit' ? toFahrenheit(celsius) : celsius;
}

export function formatTemperature(celsius: number | null | undefined, unit: Unit): string {
  const value = convertTemperature(celsius, unit);
  return Number.isFinite(value) ? `${Math.round(value)}°` : '—';
}

export function unitLabel(unit: Unit): string {
  return unit === 'fahrenheit' ? '°F' : '°C';
}

export function formatTemperatureWithUnit(celsius: number | null | undefined, unit: Unit): string {
  const formatted = formatTemperature(celsius, unit);
  return formatted === '—' ? formatted : `${formatted}${unitLabel(unit).slice(1)}`;
}
