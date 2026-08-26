import { type FormEvent, useState } from 'react';

export interface SearchBarProps {
  onSearch: (city: string) => void;
  disabled?: boolean;
}

export default function SearchBar({ onSearch, disabled = false }: SearchBarProps) {
  const [city, setCity] = useState('');
  const isSubmitDisabled = disabled || city.trim().length === 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedCity = city.trim();
    if (!normalizedCity || disabled) {
      return;
    }

    onSearch(normalizedCity);
  }

  return (
    <form
      aria-label="Pesquisa"
      className="min-w-0 w-full max-w-xl"
      onSubmit={handleSubmit}
      role="search"
    >
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-3 shadow-glass backdrop-blur-md sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-white/80" htmlFor="city-search">
            Cidade
          </label>
          <input
            aria-describedby="city-search-hint"
            aria-required="true"
            autoComplete="off"
            className="w-full min-w-0 rounded-lg border border-white/10 bg-night-800/70 px-3 py-2.5 text-white outline-none transition placeholder:text-white/60 focus:border-accent-400 focus:ring-2 focus:ring-accent-400/40 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={disabled}
            id="city-search"
            name="city"
            onChange={(event) => setCity(event.target.value)}
            placeholder="Digite o nome da cidade"
            type="text"
            value={city}
          />
          <span className="sr-only" id="city-search-hint">
            Informe uma cidade para consultar o clima.
          </span>
        </div>
        <button
          className="rounded-lg bg-accent-600 px-4 py-2.5 font-semibold text-white transition hover:bg-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2 focus:ring-offset-night-900 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-accent-600"
          disabled={isSubmitDisabled}
          type="submit"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}
