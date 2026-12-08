/** MPL-2.0 · RCF §9.1 · FT-005.3a. */
import { expect, it } from 'vitest';
import { classifyOfferGains } from './offer-gain-bands';
import type { NumericInput } from './model';

const limits = { maxInputLength: 128, maxDigits: 256 };
const numberInput = (value: string): NumericInput => ({ status: 'provided', value });
const gain = (numerator: string, denominator = '1') => ({ status: 'ready', value: { numerator, denominator } } as const);
const bounds = (low: string, high: string) => ({ badBelow: numberInput(low), goodFrom: numberInput(high) });
const thresholds = { payoutPerKm: bounds('1', '2'), payoutPerHour: bounds('35', '60') };
const card = { payoutPerKm: gain('2'), payoutPerHour: gain('60') };
const missing = { status: 'unavailable', reason: 'Distância ausente.' } as const;

it('usa as duas fronteiras exatas e conserva as unidades independentes', () => {
  for (const [metric, expected] of [
    [gain('999999', '1000000'), 'red'], [gain('1'), 'yellow'],
    [gain('1999999', '1000000'), 'yellow'], [gain('2'), 'green'], [gain('201', '100'), 'green'],
  ] as const) {
    const result = classifyOfferGains({ ...card, payoutPerKm: metric }, thresholds, limits);
    expect(result).toEqual({ payoutPerKm: { status: expected }, payoutPerHour: { status: 'green' }, worst: expected });
  }
});

it('combina ambas as ordens e preserva a indisponibilidade mesmo diante de vermelho', () => {
  const km = [gain('0'), gain('1'), gain('2'), missing];
  const hour = [gain('34'), gain('35'), gain('60'), missing];
  const expected = [
    ['red', 'red', 'red', 'red'], ['red', 'yellow', 'yellow', 'unavailable'],
    ['red', 'yellow', 'green', 'unavailable'], ['red', 'unavailable', 'unavailable', 'unavailable'],
  ];
  for (const [i, payoutPerKm] of km.entries()) {
    for (const [j, payoutPerHour] of hour.entries()) {
      const result = classifyOfferGains({ payoutPerKm, payoutPerHour }, thresholds, limits);
      expect(result.worst).toBe(expected[i][j]);
      if (payoutPerKm.status === 'unavailable') expect(result.payoutPerKm).toEqual(missing);
      if (payoutPerHour.status === 'unavailable') expect(result.payoutPerHour).toEqual(missing);
    }
  }
});

it('sinaliza configuração incompleta, fora do domínio ou desordenada e orçamento insuficiente', () => {
  for (const payoutPerKm of [bounds('2', '2.00'), bounds('3', '2'), bounds('-1', '2'), bounds('x', '2'),
    { ...bounds('0', '2'), goodFrom: { status: 'not-provided', reason: 'Sem configuração.' } as const }]) {
    const result = classifyOfferGains(card, { ...thresholds, payoutPerKm }, limits);
    expect(result.payoutPerKm).toMatchObject({ status: 'unavailable', reason: expect.any(String) });
    expect(result.payoutPerHour.status).toBe('green');
    expect(result.worst).toBe('unavailable');
  }
  expect(classifyOfferGains(card, thresholds, { ...limits, maxDigits: 0 }).worst).toBe('unavailable');
});
