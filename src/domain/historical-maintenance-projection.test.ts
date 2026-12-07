/** MPL-2.0 · RCF §6.2, tabela de provisões históricas e totais derivados. */
import { describe, expect, it } from 'vitest';
import { projectHistoricalMaintenance } from './historical-maintenance-projection';

const limits = { maxDigits: 64, maxInputLength: 128 };
const r = (numerator: string, denominator = '1') => ({ numerator, denominator });
const adoption = { kind: 'adopt-historical-hypothesis', reason: 'Simular a tabela histórica neste cenário' } as const;

describe('provisão histórica opcional por distância total', () => {
  it.each([
    ['optimistic', r('39', '200'), r('39', '2')],
    ['balanced', r('59', '200'), r('59', '2')],
    ['pessimistic', r('11', '25'), r('44')],
  ] as const)('projeta o perfil %s para 100 km sem arredondar as taxas', (profile, ratePerKm, plannedAmount) => {
    expect(projectHistoricalMaintenance('C', profile, adoption, r('100'), limits)).toMatchObject({
      status: 'projected', scenarioId: 'C', profileId: profile, basis: adoption.reason, ratePerKm, plannedAmount,
    });
  });

  it('distingue distância zero de distância pendente e de hipótese sem adoção', () => {
    expect(projectHistoricalMaintenance('C', 'balanced', adoption, r('0'), limits)).toMatchObject({
      status: 'projected', ratePerKm: r('59', '200'), plannedAmount: r('0'),
    });
    expect(projectHistoricalMaintenance('C', 'balanced', adoption, null, limits).status).toBe('unavailable');
    expect(projectHistoricalMaintenance('C', 'balanced', null, r('0'), limits).status).toBe('unavailable');
    expect(projectHistoricalMaintenance('C', 'balanced', { ...adoption, reason: ' ' }, r('100'), limits).status).toBe('unavailable');
  });

  it('interrompe a projeção quando a distância ou o orçamento não permitem o cálculo', () => {
    for (const distance of [r('-1'), r('1', '0')]) {
      expect(projectHistoricalMaintenance('C', 'balanced', adoption, distance, limits).status).toBe('unavailable');
    }
    expect(projectHistoricalMaintenance('C', 'balanced', adoption, r('100'), { ...limits, maxDigits: 0 }).status).toBe('unavailable');
  });
});
