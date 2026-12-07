/** MPL-2.0 · RCF §6.1 · FT-004.4a. */
import { expect, it } from 'vitest';
import { estimateFuelBlend } from './fuel-blend';
import type { NumericInput } from './model';

const limits = { maxInputLength: 128, maxDigits: 256 };
const provided = (value: string): NumericInput => ({ status: 'provided', value });
const missing: NumericInput = { status: 'not-provided', reason: 'Pendente.' };
const inputs = { ethanolPercent: provided('50'), ethanolPrice: provided('4'), gasolinePrice: provided('6'),
  blendEfficiency: provided('8'), usableLitres: provided('10') };
const ready = (numerator: string, denominator = '1') => ({ status: 'ready', value: { numerator, denominator } });

it('pondera o preço por volume e usa apenas a eficiência informada para a composição', () => {
  expect(estimateFuelBlend(inputs, limits)).toMatchObject({ status: 'composition', pricePerLitre: ready('5'),
    costPerKm: ready('5', '8'), rangeKm: ready('80') });
  for (const [pct, n, d] of [['46', '127', '25'], ['54', '123', '25'], ['12.5', '23', '4']]) {
    expect(estimateFuelBlend({ ...inputs, ethanolPercent: provided(pct) }, limits)).toMatchObject({ pricePerLitre: ready(n, d) });
  }
});

it('nos extremos requer somente o preço do combustível presente', () => {
  expect(estimateFuelBlend({ ...inputs, ethanolPercent: provided('0'), ethanolPrice: missing }, limits))
    .toMatchObject({ pricePerLitre: ready('6') });
  expect(estimateFuelBlend({ ...inputs, ethanolPercent: provided('100'), gasolinePrice: missing }, limits))
    .toMatchObject({ pricePerLitre: ready('4') });
});

it('preserva os indicadores independentes e não infere eficiência', () => {
  const unavailable = { status: 'unavailable' };
  expect(estimateFuelBlend({ ...inputs, blendEfficiency: missing }, limits)).toMatchObject({
    pricePerLitre: ready('5'), costPerKm: unavailable, rangeKm: unavailable });
  expect(estimateFuelBlend({ ...inputs, gasolinePrice: missing }, limits)).toMatchObject({
    pricePerLitre: unavailable, costPerKm: unavailable, rangeKm: ready('80') });
  expect(estimateFuelBlend({ ...inputs, usableLitres: provided('0') }, limits)).toMatchObject({ rangeKm: ready('0') });
  expect(estimateFuelBlend({ ...inputs, usableLitres: missing }, limits)).toMatchObject({ costPerKm: ready('5', '8'), rangeKm: unavailable });
  expect(estimateFuelBlend({ ...inputs, blendEfficiency: provided('0') }, limits)).toMatchObject({ costPerKm: unavailable });
});

it('impede composição inválida e respeita os limites da aritmética', () => {
  for (const ethanolPercent of [missing, provided('-1'), provided('100.01')]) {
    expect(estimateFuelBlend({ ...inputs, ethanolPercent }, limits).status).toBe('unavailable');
  }
  expect(estimateFuelBlend(inputs, { ...limits, maxDigits: 0 }).status).toBe('unavailable');
});
