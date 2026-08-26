import { formatTemperatureWithUnit } from '../lib/temperature';
import { getWeatherIcon, getWeatherLabel } from '../lib/weatherCodes';
import type { City, CurrentWeather as CurrentWeatherData, Unit } from '../types/weather';

export interface CurrentWeatherProps {
  city: City;
  current: CurrentWeatherData;
  unit: Unit;
}

interface MetricProps {
  icon: string;
  label: string;
  value: string;
}

function Metric({ icon, label, value }: MetricProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md">
      <span aria-hidden="true" className="text-xl">
        {icon}
      </span>
      <div>
        <p className="text-xs text-white/60">{label}</p>
        <p className="font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

function formatMetric(value: number, suffix: string): string {
  return Number.isFinite(value) ? `${Math.round(value)}${suffix}` : '—';
}

export default function CurrentWeather({ city, current, unit }: CurrentWeatherProps) {
  const location = [city.admin1, city.country].filter(Boolean).join(', ');
  const temperature = formatTemperatureWithUnit(current.temperature, unit);

  return (
    <section
      aria-label="Clima atual"
      className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-glass backdrop-blur-md md:p-8"
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="break-words text-2xl font-bold text-white md:text-3xl">{city.name}</h2>
          {location && <p className="break-words text-white/70">{location}</p>}

          <div className="mt-8 flex items-center gap-4">
            <span aria-hidden="true" className="text-6xl">
              {getWeatherIcon(current.weatherCode)}
            </span>
            <p className="text-6xl font-light tracking-tight text-white md:text-7xl">
              {temperature}
            </p>
          </div>
          <p className="mt-3 text-lg text-white/80">{getWeatherLabel(current.weatherCode)}</p>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-3 lg:max-w-md">
          <Metric icon="💧" label="Umidade" value={formatMetric(current.humidity, '%')} />
          <Metric icon="💨" label="Vento" value={formatMetric(current.windSpeed, ' km/h')} />
          <Metric
            icon="🌧️"
            label="Precipitação"
            value={formatMetric(current.precipitation, ' mm')}
          />
          <Metric icon="📊" label="Pressão" value={formatMetric(current.pressure, ' hPa')} />
        </div>
      </div>
    </section>
  );
}
