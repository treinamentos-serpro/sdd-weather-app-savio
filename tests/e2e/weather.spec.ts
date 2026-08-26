import { expect, test } from '@playwright/test';

test.describe('fluxo principal do Weather App', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/geocoding-api.open-meteo.com/v1/search**', async (route) => {
      const response = route.request().url().includes('Cidade%20inexistente')
        ? {}
        : {
            results: [
              {
                id: 3448439,
                name: 'São Paulo',
                country: 'Brasil',
                admin1: 'São Paulo',
                latitude: -23.5505,
                longitude: -46.6333,
                timezone: 'America/Sao_Paulo',
              },
            ],
          };

      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(response),
      });
    });

    await page.route('**/api.open-meteo.com/v1/forecast**', async (route) => {
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          current: {
            time: '2026-08-26T14:00',
            temperature_2m: 0,
            relative_humidity_2m: 68,
            wind_speed_10m: 14,
            surface_pressure: 1015,
            precipitation: 0,
            weather_code: 0,
            is_day: 1,
          },
          daily: {
            time: ['2026-08-26', '2026-08-27', '2026-08-28', '2026-08-29', '2026-08-30'],
            temperature_2m_min: [-4, -2, 1, 3, 0],
            temperature_2m_max: [5, 7, 9, 10, 8],
            weather_code: [0, 1, 2, 3, 61],
            precipitation_probability_max: [5, 10, 20, 30, 60],
          },
        }),
      });
    });
  });

  test('permite buscar uma cidade, ver a previsão e alternar para Fahrenheit', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('textbox', { name: 'Cidade' }).fill('São Paulo');
    await page.getByRole('button', { name: 'Buscar' }).click();

    await expect(page.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Previsão de 5 dias' })).toBeVisible();
    await expect(page.getByText('Hoje')).toBeVisible();

    await page.getByRole('button', { name: 'Usar Fahrenheit' }).click();

    await expect(page.getByRole('region', { name: 'Clima atual' }).getByText('32°F')).toBeVisible();
  });

  test('mostra mensagem quando o geocoding não retorna resultados', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('textbox', { name: 'Cidade' }).fill('Cidade inexistente');
    await page.getByRole('button', { name: 'Buscar' }).click();

    await expect(page.getByRole('heading', { name: /Nenhuma cidade encontrada/ })).toBeVisible();
  });

  test('renderiza o fluxo principal no viewport mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    await page.getByRole('textbox', { name: 'Cidade' }).fill('São Paulo');
    await page.getByRole('button', { name: 'Buscar' }).click();

    const currentWeather = page.getByRole('region', { name: 'Clima atual' });
    await expect(currentWeather.getByRole('heading', { name: 'São Paulo' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Previsão de 5 dias' })).toBeVisible();
    await expect(currentWeather.getByText('0°C')).toBeVisible();
  });
});
