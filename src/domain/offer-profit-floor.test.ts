/** MPL-2.0 · RCF §§9.1 e 9.3 · FT-005.4. */
import { expect, it } from 'vitest';
import { calculateOfferCard } from './offer-card';
import { checkOfferProfitFloor } from './offer-profit-floor';
import type { NumericInput } from './model';

const limits = { maxInputLength: 128, maxDigits: 256 };
const provided = (value: string): NumericInput => ({ status: 'provided', value });
const missing: NumericInput = { status: 'not-provided', reason: 'Não informado.' };
const offer = { driverPayout: provided('2'), pickupKm: provided('0.1'), tripKm: provided('0.3'),
  pickupMinutes: provided('0.5'), tripMinutes: provided('1.5'), rotaProCostPerKm: provided('0.45') };
const margin = (cost: NumericInput) => calculateOfferCard({ ...offer, rotaProCostPerKm: cost }, limits).profitPercent;

it('aplica à corrida F12 o piso exato em percentual, inclusive na igualdade', () => {
  const percent = margin(provided('0.45'));
  expect(checkOfferProfitFloor(percent, provided('91'), limits).status).toBe('met');
  expect(checkOfferProfitFloor(percent, provided('91.000001'), limits).status).toBe('reject');
  expect(checkOfferProfitFloor(percent, provided('90.999999'), limits).status).toBe('met');
});

it('distingue perda, margem calculada de 100% e custo ausente', () => {
  expect(checkOfferProfitFloor(margin(provided('6')), provided('1'), limits).status).toBe('reject');
  expect(checkOfferProfitFloor(margin(provided('0')), provided('99.9999'), limits).status).toBe('met');
  expect(checkOfferProfitFloor(margin(missing), provided('91'), limits)).toMatchObject({ status: 'pending', reason: expect.stringContaining('Custo') });
});

it('reconhece filtro desativado, configuração incompatível e falha de comparação', () => {
  const percent = margin(provided('0.45'));
  expect(checkOfferProfitFloor(percent, provided('0.00'), limits)).toMatchObject({ status: 'pending', reason: expect.stringContaining('desativa') });
  for (const floor of [missing, provided('-1'), provided('100'), provided('101'), provided('x')]) {
    expect(checkOfferProfitFloor(percent, floor, limits).status).toBe('pending');
  }
  expect(checkOfferProfitFloor(percent, provided('91'), { ...limits, maxDigits: 0 }).status).toBe('pending');
});
