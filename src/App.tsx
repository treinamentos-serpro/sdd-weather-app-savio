import { useEffect, useRef, useState } from 'react';
import CityResults from './components/CityResults';
import CurrentWeather from './components/CurrentWeather';
import ForecastList from './components/ForecastList';
import SearchBar from './components/SearchBar';
import EmptyState from './components/states/EmptyState';
import ErrorState from './components/states/ErrorState';
import LoadingState from './components/states/LoadingState';
import UnitToggle from './components/UnitToggle';
import { useWeather } from './hooks/useWeather';
import type { Unit } from './types/weather';

export default function App() {
  const { cities, data, error, query, retry, search, selectCity, status } = useWeather();
  const [unit, setUnit] = useState<Unit>('celsius');
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (status === 'success' || status === 'empty' || status === 'error') {
      mainRef.current?.focus();
    }
  }, [status]);

  return (
    <div className="min-h-screen bg-night-900 text-white">
      <header className="border-b border-white/10 bg-night-900/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <a className="flex items-center gap-3" href="/" aria-label="WeatherView início">
            <span aria-hidden="true" className="text-2xl text-sun">
              ☀️
            </span>
            <span className="text-lg font-bold tracking-wide">WeatherView</span>
          </a>
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end lg:flex-1 lg:justify-end">
            <SearchBar disabled={status === 'loading'} onSearch={search} />
            <UnitToggle unit={unit} onChange={setUnit} />
          </div>
        </div>
      </header>

      <main
        aria-busy={status === 'loading'}
        className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 outline-none focus-visible:ring-2 focus-visible:ring-accent-400 sm:px-6 lg:py-12"
        ref={mainRef}
        tabIndex={-1}
      >
        <CityResults cities={cities} onSelect={selectCity} />
        {status === 'idle' && (
          <EmptyState
            hint="Digite o nome de uma cidade para consultar as condições atuais."
            title="Busque uma cidade para começar"
          />
        )}

        {status === 'loading' && <LoadingState />}

        {status === 'empty' && (
          <EmptyState
            hint="Verifique a grafia e tente uma nova busca."
            title={`Nenhuma cidade encontrada para "${query}"`}
          />
        )}

        {status === 'error' && (
          <ErrorState
            message={error ?? 'Não foi possível carregar o clima. Tente novamente.'}
            onRetry={retry}
          />
        )}

        {status === 'success' && data && (
          <>
            <CurrentWeather city={data.city} current={data.currentWeather} unit={unit} />
            <ForecastList forecast={data.forecastDays} unit={unit} />
          </>
        )}
      </main>

      <footer className="px-4 py-8 text-center text-sm text-white/50">
        Dados meteorológicos via Open-Meteo
      </footer>
    </div>
  );
}
