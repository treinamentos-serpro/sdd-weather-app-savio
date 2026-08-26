import type { WeatherData } from '../types/weather';

export const weatherDataMock: WeatherData = {
  city: {
    id: '3448439',
    name: 'São Paulo',
    country: 'Brasil',
    admin1: 'São Paulo',
    latitude: -23.5505,
    longitude: -46.6333,
    timezone: 'America/Sao_Paulo',
  },
  currentWeather: {
    time: '2026-08-26T14:00',
    temperature: 22,
    weatherCode: 2,
    weatherDescription: 'Parcialmente nublado',
    isDay: 1,
    humidity: 68,
    windSpeed: 14,
    precipitation: 0.2,
    pressure: 1015,
  },
  forecastDays: [
    {
      date: '2026-08-26',
      temperatureMin: 16,
      temperatureMax: 24,
      weatherCode: 2,
      weatherDescription: 'Parcialmente nublado',
      precipitationProbability: 20,
    },
    {
      date: '2026-08-27',
      temperatureMin: 15,
      temperatureMax: 25,
      weatherCode: 0,
      weatherDescription: 'Céu limpo',
      precipitationProbability: 5,
    },
    {
      date: '2026-08-28',
      temperatureMin: 17,
      temperatureMax: 23,
      weatherCode: 61,
      weatherDescription: 'Chuva fraca',
      precipitationProbability: 65,
    },
    {
      date: '2026-08-29',
      temperatureMin: 14,
      temperatureMax: 21,
      weatherCode: 3,
      weatherDescription: 'Nublado',
      precipitationProbability: 30,
    },
    {
      date: '2026-08-30',
      temperatureMin: 13,
      temperatureMax: 22,
      weatherCode: 1,
      weatherDescription: 'Predominantemente limpo',
      precipitationProbability: 10,
    },
  ],
  unit: 'celsius',
};

export default weatherDataMock;
