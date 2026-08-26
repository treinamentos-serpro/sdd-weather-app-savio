import { getDayLabel, getShortDate } from '../lib/format';
import { formatTemperatureWithUnit } from '../lib/temperature';
import { getWeatherIcon, getWeatherLabel } from '../lib/weatherCodes';
import type { ForecastDay, Unit } from '../types/weather';

export interface ForecastCardProps {
  day: ForecastDay;
  index: number;
  unit: Unit;
}

export default function ForecastCard({ day, index, unit }: ForecastCardProps) {
  const condition = getWeatherLabel(day.weatherCode);
  const precipitationProbability = Number.isFinite(day.precipitationProbability)
    ? Math.round(day.precipitationProbability)
    : 0;

  return (
    <li className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-center text-white shadow-glass backdrop-blur-md sm:p-4">
      <p className="font-semibold">{getDayLabel(day.date, index)}</p>
      <p className="text-xs text-white/60">{getShortDate(day.date)}</p>
      <span aria-hidden="true" className="text-3xl">
        {getWeatherIcon(day.weatherCode)}
      </span>
      <p className="text-xs text-white/70">{condition}</p>
      <p className="text-sm">
        <span className="font-semibold">{formatTemperatureWithUnit(day.temperatureMax, unit)}</span>{' '}
        <span className="text-white/60">{formatTemperatureWithUnit(day.temperatureMin, unit)}</span>
      </p>
      <p className="text-xs text-accent-400">Chuva: {precipitationProbability}%</p>
    </li>
  );
}
