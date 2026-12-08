/** MPL-2.0 · RCF §9.2 · FT-005.5. */
import { expect, it } from 'vitest';
import { screenOfferWithRatingBand } from './offer-screening';
import type { NumericInput } from './model';
const limits = { maxDigits: 256, maxInputLength: 128 };
const number = (value: string): NumericInput => ({ status: 'provided', value });
function run(rating: string, low = '4.8', high = '4.9') {
  return screenOfferWithRatingBand(number(rating), 'inside', { badBelow: number(low), goodFrom: number(high) }, limits);
}

it('preserva a recusa obrigatória mesmo com configuração inválida e território fora', () => {
  const result = screenOfferWithRatingBand(number('4.75'), 'outside', { badBelow: number('4.0'), goodFrom: number('4.1') }, limits);
  expect(result.band.status).toBe('unavailable');
  expect(result.status).toBe('reject');
  expect(result.blockers).toHaveLength(2);
});
it('aplica fronteiras distintas sem arredondar a nota apresentada', () => {
  expect(run('4.799999').status).toBe('reject');
  expect(run('4.8').band.status).toBe('yellow');
  expect(run('4.899999').band.status).toBe('yellow');
  expect(run('4.9').band.status).toBe('green');
  expect(run('5', '4.9', '5').band.status).toBe('green');
  const higher = run('4.85', '4.86', '4.99');
  expect(higher.status).toBe('reject');
  expect(higher.blockers).toHaveLength(1);
});
it('retém a pendência quando a nota ou os limites não permitem classificação', () => {
  for (const [score, low, high] of [['5','4.79','4.9'],['5','4.8','5.01'],['5','4.9','4.9'],['4.9','5','4.8'],['5.1','4.8','4.9'],['5','','5']]) {
    expect(run(score, low, high)).toMatchObject({ status: 'pending', band: { status: 'unavailable' } });
  }
});
