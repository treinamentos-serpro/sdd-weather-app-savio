import type { City } from '../types/weather';

export interface CityResultsProps {
  cities: City[];
  onSelect: (city: City) => void;
}

export default function CityResults({ cities, onSelect }: CityResultsProps) {
  if (cities.length < 2) return null;

  return (
    <section aria-labelledby="city-results-heading">
      <h2 className="mb-3 text-lg font-semibold text-white" id="city-results-heading">
        Escolha uma cidade
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => (
          <li key={city.id}>
            <button
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left text-white shadow-glass backdrop-blur-md transition hover:border-accent-400 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900"
              onClick={() => onSelect(city)}
              type="button"
            >
              <span className="block font-semibold">{city.name}</span>
              <span className="block text-sm text-white/70">
                {[city.admin1, city.country].filter(Boolean).join(', ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
