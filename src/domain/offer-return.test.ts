/** MPL-2.0 · RCF §§9.1 e 10 · FT-005.7. */
import { expect, it } from 'vitest';
import { calculateOfferCard, calculateOfferReturn } from './offer-card';
import type { NumericInput } from './model';

const limits = { maxDigits: 256, maxInputLength: 128 };
const n = (value: string): NumericInput => ({ status: 'provided', value });
const blank: NumericInput = { status: 'not-provided', reason: 'Não informado.' };
const ready = (numerator: string, denominator = '1') => ({ status: 'ready', value: { numerator, denominator } });
const inputs = { driverPayout: n('2'), pickupKm: n('0.1'), tripKm: n('0.3'), pickupMinutes: n('0.5'),
  tripMinutes: n('1.5'), rotaProCostPerKm: n('0.45') };
const card = calculateOfferCard(inputs, limits);
const reposition = { distanceKm: n('0.6'), durationMinutes: n('3'), variableCostPerKm: n('0.5') };

it('acrescenta km, minutos e gasto apenas à projeção operacional do retorno', () => {
  const snapshot = structuredClone(card);
  expect(calculateOfferReturn(card, reposition, limits)).toEqual({
    totalDistanceKm: ready('1'), totalMinutes: ready('5'), additionalCost: ready('3', '10'),
  });
  expect(card).toEqual(snapshot);
  expect(card.profitPercent).toMatchObject(ready('91'));
});
it('mantém saídas independentes quando faltam custo operacional, dados do cartão ou tempo', () => {
  const missingCost = calculateOfferReturn(card, { ...reposition, variableCostPerKm: blank }, limits);
  expect(missingCost).toMatchObject({ totalDistanceKm: ready('1'), totalMinutes: ready('5'), additionalCost: { status: 'unavailable' } });
  const partial = calculateOfferCard({ ...inputs, pickupKm: blank, rotaProCostPerKm: blank }, limits);
  const result = calculateOfferReturn(partial, { ...reposition, durationMinutes: blank }, limits);
  expect(result).toMatchObject({ totalDistanceKm: { status: 'unavailable' }, totalMinutes: { status: 'unavailable' }, additionalCost: ready('3', '10') });
});
it('distingue zero explícito de retorno desconhecido e tempo incompatível', () => {
  const zero = { durationMinutes: n('0'), distanceKm: n('0'), variableCostPerKm: blank };
  expect(calculateOfferReturn(card, zero, limits)).toMatchObject({
    totalDistanceKm: ready('2', '5'), totalMinutes: ready('2'), additionalCost: ready('0'),
  });
  for (const distanceKm of [n('0.1'), blank, n('-1')]) {
    expect(calculateOfferReturn(card, { ...zero, distanceKm }, limits).totalMinutes.status).toBe('unavailable');
  }
  expect(calculateOfferReturn(card, reposition, { ...limits, maxDigits: 0 }).additionalCost.status).toBe('unavailable');
});
