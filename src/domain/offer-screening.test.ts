/** MPL-2.0 · RCF §9.2 e F13 · FT-005.2a. */
import { expect, it } from 'vitest';
import { screenOffer } from './offer-screening';
import type { NumericInput } from './model';

const limits = { maxInputLength: 128, maxDigits: 256 };
const provided = (value: string): NumericInput => ({ status: 'provided', value });

it('verifica a fronteira exata e libera apenas a avaliação dos demais critérios', () => {
  for (const rating of ['4.75', '4.799999']) expect(screenOffer(provided(rating), 'inside', limits).status).toBe('reject');
  for (const rating of ['4.80', '4.85', '5']) {
    expect(screenOffer(provided(rating), 'inside', limits)).toEqual({ status: 'continue-assessment', blockers: [], pending: [] });
  }
});

it('retém os dois bloqueios e mantém os motivos pendentes quando houver recusa', () => {
  expect(screenOffer(provided('4.75'), 'outside', limits).blockers).toHaveLength(2);
  const result = screenOffer(provided('4.75'), 'unchecked', limits);
  expect(result.status).toBe('reject');
  expect(result.pending).toHaveLength(1);
  expect(screenOffer({ status: 'not-provided', reason: 'Sem nota' }, 'outside', limits).status).toBe('reject');
});

it('não promove dados inválidos nem território desconhecido a conformidade', () => {
  for (const score of ['5.01', '-1', 'inválida']) expect(screenOffer(provided(score), 'inside', limits).status).toBe('pending');
  expect(screenOffer(provided('5'), 'unchecked', limits).status).toBe('pending');
  expect(screenOffer(provided('5'), 'inside', { ...limits, maxDigits: 0 }).status).toBe('pending');
});
