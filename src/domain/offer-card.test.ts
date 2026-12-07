/** MPL-2.0 · RCF §9.1 e F12 · FT-005.1. */
import { expect, it } from 'vitest';
import { calculateOfferCard } from './offer-card';
import type { NumericInput } from './model';

const provided = (value: string): NumericInput => ({ status: 'provided', value });
const missing: NumericInput = { status: 'not-provided', reason: 'Ainda não informado.' };
const limits = { maxInputLength: 128, maxDigits: 256 };
const offer = { driverPayout: provided('2'), pickupKm: provided('0.1'), tripKm: provided('0.3'),
  pickupMinutes: provided('0.5'), tripMinutes: provided('1.5'), rotaProCostPerKm: provided('0.45') };
const ready = (numerator: string, denominator = '1') => ({ status: 'ready', value: { numerator, denominator } });
const unavailable = { status: 'unavailable' };

it('reproduz os indicadores da corrida curta do RCF somando a coleta uma vez', () => {
  expect(calculateOfferCard(offer, limits)).toMatchObject({ kind: 'offer-simulation', distanceKm: ready('2', '5'),
    durationMinutes: ready('2'), payoutPerKm: ready('5'), payoutPerHour: ready('60'),
    profit: ready('91', '50'), profitPercent: ready('91') });
});

it('preserva perdas e distingue custo desconhecido de zero explícito', () => {
  expect(calculateOfferCard({ ...offer, rotaProCostPerKm: provided('6') }, limits)).toMatchObject({
    profit: ready('-2', '5'), profitPercent: ready('-20') });
  expect(calculateOfferCard({ ...offer, rotaProCostPerKm: missing }, limits)).toMatchObject({
    payoutPerKm: ready('5'), payoutPerHour: ready('60'), profit: unavailable, profitPercent: unavailable });
  expect(calculateOfferCard({ ...offer, rotaProCostPerKm: { status: 'confirmed-zero', value: '0' } }, limits))
    .toMatchObject({ profit: ready('2'), profitPercent: ready('100') });
});

it('separa os denominadores e preserva um trecho de coleta explicitamente zero', () => {
  expect(calculateOfferCard({ ...offer, pickupMinutes: provided('0'), tripMinutes: provided('0') }, limits))
    .toMatchObject({ payoutPerKm: ready('5'), payoutPerHour: unavailable, profitPercent: ready('91') });
  expect(calculateOfferCard({ ...offer, pickupKm: provided('0'), tripKm: provided('0') }, limits))
    .toMatchObject({ payoutPerHour: ready('60'), payoutPerKm: unavailable, profit: unavailable });
  expect(calculateOfferCard({ ...offer, pickupKm: provided('0'), tripKm: provided('0.4') }, limits))
    .toMatchObject({ distanceKm: ready('2', '5') });
  expect(calculateOfferCard({ ...offer, pickupKm: missing }, limits)).toMatchObject({
    payoutPerKm: unavailable, profit: unavailable, payoutPerHour: ready('60') });
});

it('recusa repasse zero, trechos negativos e política aritmética inválida', () => {
  expect(calculateOfferCard({ ...offer, driverPayout: provided('0') }, limits))
    .toMatchObject({ payoutPerKm: unavailable, payoutPerHour: unavailable, profitPercent: unavailable });
  expect(calculateOfferCard({ ...offer, tripKm: provided('-1') }, limits)).toMatchObject({ distanceKm: unavailable });
  expect(calculateOfferCard(offer, { ...limits, maxDigits: 0 })).toMatchObject({ profit: unavailable, payoutPerHour: unavailable });
});
