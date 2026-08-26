/** Unidade usada para exibir temperaturas na interface. */
export type Unit = 'celsius' | 'fahrenheit';

/** Cidade selecionada pelo usuário. */
export interface City {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

/** Condições meteorológicas atuais, sempre armazenadas em Celsius. */
export interface CurrentWeather {
  time: string;
  temperature: number | null;
  weatherCode: number;
  weatherDescription: string;
  isDay: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  pressure: number;
}

/** Previsão diária, sempre armazenada em Celsius. */
export interface ForecastDay {
  date: string;
  temperatureMin: number;
  temperatureMax: number;
  weatherCode: number;
  weatherDescription: string;
  precipitationProbability: number;
}

/** Dados meteorológicos da cidade selecionada. */
export interface WeatherData {
  city: City;
  currentWeather: CurrentWeather;
  forecastDays: ForecastDay[];
  unit: Unit;
}
