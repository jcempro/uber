/** MPL-2.0 · RCF §§8 e 9.1. */
import { expect, it } from 'vitest';
import { formatAmount } from './format-amount';

it('formata o prejuízo com sinal e arredonda os meios centavos simetricamente', () => {
  expect(formatAmount({ numerator: '-2', denominator: '5' }, 2)).toBe('-0,40');
  expect(formatAmount({ numerator: '-1', denominator: '200' }, 2)).toBe('-0,01');
  expect(formatAmount({ numerator: '1', denominator: '200' }, 2)).toBe('0,01');
  expect(formatAmount({ numerator: '-20', denominator: '1' }, 0)).toBe('-20');
});
