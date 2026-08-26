interface WeatherInfo {
  label: string;
  icon: string;
}

const WEATHER_CODE_MAP: Record<number, WeatherInfo> = {
  0: { label: 'Céu limpo', icon: '☀️' },
  1: { label: 'Predominantemente limpo', icon: '🌤️' },
  2: { label: 'Parcialmente nublado', icon: '⛅' },
  3: { label: 'Nublado', icon: '☁️' },
  45: { label: 'Névoa', icon: '🌫️' },
  48: { label: 'Névoa com gelo', icon: '🌫️' },
  51: { label: 'Garoa leve', icon: '🌦️' },
  53: { label: 'Garoa moderada', icon: '🌦️' },
  55: { label: 'Garoa intensa', icon: '🌧️' },
  61: { label: 'Chuva fraca', icon: '🌦️' },
  63: { label: 'Chuva moderada', icon: '🌧️' },
  65: { label: 'Chuva forte', icon: '🌧️' },
  71: { label: 'Neve fraca', icon: '🌨️' },
  73: { label: 'Neve moderada', icon: '🌨️' },
  75: { label: 'Neve forte', icon: '❄️' },
  80: { label: 'Pancadas de chuva', icon: '🌦️' },
  81: { label: 'Pancadas de chuva moderadas', icon: '🌧️' },
  82: { label: 'Pancadas de chuva fortes', icon: '⛈️' },
  95: { label: 'Trovoadas', icon: '⛈️' },
  96: { label: 'Trovoadas com granizo', icon: '⛈️' },
  99: { label: 'Trovoadas com granizo forte', icon: '⛈️' },
};

const UNKNOWN: WeatherInfo = {
  label: 'Condição desconhecida',
  icon: '🌡️',
};

export function getWeatherInfo(code: number): WeatherInfo {
  return WEATHER_CODE_MAP[code] ?? UNKNOWN;
}

export function getWeatherLabel(code: number): string {
  return getWeatherInfo(code).label;
}

export function getWeatherIcon(code: number): string {
  return getWeatherInfo(code).icon;
}
