import { describe, expect, it } from 'vitest';
import { getDayLabel, getShortDate } from '../../src/lib/format';

describe('format', () => {
  it('retorna Hoje para o primeiro item', () => {
    expect(getDayLabel('2026-06-16', 0)).toBe('Hoje');
  });

  it('retorna Amanhã para o segundo item', () => {
    expect(getDayLabel('2026-06-17', 1)).toBe('Amanhã');
  });

  it('retorna o dia da semana para os demais itens', () => {
    expect(getDayLabel('2026-06-18', 2)).toBe('Qui');
  });

  it('formata a data curta com dia e mês em português', () => {
    expect(getShortDate('2026-06-16')).toBe('16 Jun');
  });
});
