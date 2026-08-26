import type { Unit } from '../types/weather';

export interface UnitToggleProps {
  unit: Unit;
  onChange: (unit: Unit) => void;
}

export default function UnitToggle({ unit, onChange }: UnitToggleProps) {
  return (
    <div
      aria-label="Unidade de temperatura"
      className="inline-flex shrink-0 rounded-lg border border-white/10 bg-white/5 p-1 shadow-glass backdrop-blur-md"
      role="group"
    >
      <button
        aria-label="Usar Celsius"
        aria-pressed={unit === 'celsius'}
        className="rounded-md px-3 py-2 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900 aria-pressed:bg-accent-600 aria-pressed:text-white aria-[pressed=false]:text-white/70 aria-[pressed=false]:hover:text-white"
        onClick={() => onChange('celsius')}
        type="button"
      >
        °C
      </button>
      <button
        aria-label="Usar Fahrenheit"
        aria-pressed={unit === 'fahrenheit'}
        className="rounded-md px-3 py-2 text-sm font-semibold text-white transition focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900 aria-pressed:bg-accent-600 aria-pressed:text-white aria-[pressed=false]:text-white/70 aria-[pressed=false]:hover:text-white"
        onClick={() => onChange('fahrenheit')}
        type="button"
      >
        °F
      </button>
    </div>
  );
}
