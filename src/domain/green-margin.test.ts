/** MPL-2.0 · RCF §9.3 · FT-005.9. */
import { expect, it } from 'vitest';
import { calculateGreenMargin } from './offer-card';
import { describeGreenMargin } from './offer-profit-floor';
import type { NumericInput } from './model';

const limits = { maxDigits: 256, maxInputLength: 128 };
const n = (value: string): NumericInput => ({ status: 'provided', value });
const missing: NumericInput = { status: 'not-provided', reason: 'Não informado.' };
const reference = (gain: string, cost: string) => calculateGreenMargin(n(gain), n(cost), limits);

it('relaciona exatamente receita e custo por km com o piso editável independente', () => {
  const value = reference('1.8', '0.45');
  expect(value).toMatchObject({ status: 'ready', value: { numerator: '75', denominator: '1' } });
  expect(describeGreenMargin(value, n('75'), limits)).toContain('coincide');
  expect(describeGreenMargin(value, n('75.000001'), limits)).toContain('mais restritivo');
  expect(describeGreenMargin(value, n('74.999999'), limits)).toContain('abaixo dessa referência');
  expect(describeGreenMargin(value, missing, limits)).toContain('pendente');
});

it('conserva a referência em perda, equilíbrio e custo zero e identifica seus limites de uso', () => {
  for (const [gain, cost, expected, phrase] of [
    ['1', '1.25', '-25', 'negativa'], ['1', '1', '0', 'desativa'], ['1', '0', '100', 'inferior a 100%'],
  ]) {
    const value = reference(gain, cost);
    expect(value).toMatchObject({ status: 'ready', value: { numerator: expected, denominator: '1' } });
    expect(describeGreenMargin(value, n('1'), limits)).toContain(phrase);
  }
  expect(describeGreenMargin(reference('1000000', '0.01'), n('99.999999'), limits)).toContain('coincide');
});

it('recusa custo ausente, ganho zero, valores inválidos e orçamento insuficiente', () => {
  for (const value of [calculateGreenMargin(n('1'), missing, limits), reference('0','1'), reference('x','1'),
    reference('1','-1'), calculateGreenMargin(n('1'), n('1'), { ...limits, maxDigits: 0 })]) {
    expect(value.status).toBe('unavailable');
  }
});
