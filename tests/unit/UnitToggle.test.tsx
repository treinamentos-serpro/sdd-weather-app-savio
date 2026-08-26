import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import CurrentWeather from '../../src/components/CurrentWeather';
import UnitToggle from '../../src/components/UnitToggle';
import type { City, CurrentWeather as CurrentWeatherData, Unit } from '../../src/types/weather';

const city: City = {
  id: 'test-city',
  name: 'São Paulo',
  country: 'Brasil',
  latitude: -23.55,
  longitude: -46.63,
};

const current: CurrentWeatherData = {
  time: '2026-08-26T14:00',
  temperature: 0,
  weatherCode: 0,
  weatherDescription: 'Céu limpo',
  isDay: 1,
  humidity: 50,
  windSpeed: 10,
  precipitation: 0,
  pressure: 1015,
};

function WeatherWithUnitToggle() {
  const [unit, setUnit] = useState<Unit>('celsius');

  return (
    <>
      <UnitToggle unit={unit} onChange={setUnit} />
      <CurrentWeather city={city} current={current} unit={unit} />
    </>
  );
}

describe('UnitToggle com CurrentWeather', () => {
  it('exibe 32°F ao selecionar Fahrenheit para uma temperatura de 0°C', async () => {
    const user = userEvent.setup();
    render(<WeatherWithUnitToggle />);

    expect(screen.getByText('0°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Usar Fahrenheit' }));

    expect(screen.getByText('32°F')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Usar Fahrenheit' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
