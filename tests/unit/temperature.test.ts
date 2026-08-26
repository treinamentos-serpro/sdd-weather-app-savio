import { describe, expect, it } from 'vitest';
import {
  convertTemperature,
  formatTemperature,
  formatTemperatureWithUnit,
  toFahrenheit,
  unitLabel,
} from '../../src/lib/temperature';

describe('temperature', () => {
  describe('toFahrenheit', () => {
    it('converte 0°C para 32°F', () => {
      expect(toFahrenheit(0)).toBe(32);
    });

    it('converte 100°C para 212°F', () => {
      expect(toFahrenheit(100)).toBe(212);
    });

    it('converte -40°C para -40°F', () => {
      expect(toFahrenheit(-40)).toBe(-40);
    });
  });

  describe('convertTemperature', () => {
    it('mantém o valor quando a unidade é Celsius', () => {
      expect(convertTemperature(20, 'celsius')).toBe(20);
    });

    it('converte o valor quando a unidade é Fahrenheit', () => {
      expect(convertTemperature(0, 'fahrenheit')).toBe(32);
    });
  });

  describe('formatTemperature', () => {
    it('arredonda para o inteiro mais próximo e adiciona o símbolo de grau', () => {
      expect(formatTemperature(20.4, 'celsius')).toBe('20°');
      expect(formatTemperature(20.5, 'celsius')).toBe('21°');
    });

    it('formata o valor convertido em Fahrenheit com um único símbolo de grau', () => {
      expect(formatTemperature(0, 'fahrenheit')).toBe('32°');
      expect(formatTemperatureWithUnit(0, 'fahrenheit')).toBe('32°F');
    });
  });

  describe('unitLabel', () => {
    it('retorna o rótulo Celsius', () => {
      expect(unitLabel('celsius')).toBe('°C');
    });

    it('retorna o rótulo Fahrenheit', () => {
      expect(unitLabel('fahrenheit')).toBe('°F');
    });
  });
});
