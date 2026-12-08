/** MPL-2.0 · RCF §7, F10 e F14 · FT-004.5a. */
import { expect, it } from 'vitest';
import type { NumericInput } from './model';
import { projectOfferFlow, type OfferFlowInputs } from './offer-flow';
const n = (value: string): NumericInput => ({ status: 'provided', value });
const missing: NumericInput = { status: 'not-provided', reason: 'Ainda não informado.' };
const limits = { maxDigits: 256, maxInputLength: 128 };
const input: OfferFlowInputs = { offersPerHour: n('6'), ratingPassFraction: n('0.8'),
  zoneAfterRating: { fraction: n('0.75'), basis: 'conditional' }, greenAfterZone: { fraction: n('0.5'), basis: 'conditional' },
  occupancyFraction: n('0.8'), pickupMinutes: n('2'), tripMinutes: n('13'), returnMinutes: n('3'), otherCycleMinutes: n('2') };
const ready = (numerator: string, denominator = '1') => ({ status: 'ready', value: { numerator, denominator } });
it('calcula cada etapa e limita as viagens por demanda, capacidade ou ambas', () => {
  expect(projectOfferFlow(input, limits)).toMatchObject({ kind: 'conditional-projection', assumptions: [],
    afterRatingPerHour: ready('24','5'), afterZonePerHour: ready('18','5'), greenPerHour: ready('9','5'),
    cycleMinutes: ready('20'), capacityPerHour: ready('12','5'), executablePerHour: ready('9','5') });
  for (const offers of ['8','10','1000']) {
    expect(projectOfferFlow({ ...input, offersPerHour: n(offers) }, limits).executablePerHour).toMatchObject(ready('12','5'));
  }
});
it('recusa marginais sem fundamento e conserva a hipótese adotada por etapa', () => {
  const marginal = { ...input.zoneAfterRating, basis: 'marginal' as const };
  const partial = projectOfferFlow({ ...input, zoneAfterRating: marginal }, limits);
  expect(partial).toMatchObject({ afterRatingPerHour: ready('24','5'), greenPerHour: { status: 'unavailable' }, capacityPerHour: ready('12','5') });
  const justified = projectOfferFlow({ ...input, zoneAfterRating: { ...marginal, conditionalAssumption: 'Independência hipotética.' } }, limits);
  expect(justified.assumptions).toEqual(['Zona após nota — Independência hipotética.']);
  expect(justified.greenPerHour).toMatchObject(ready('9','5'));
  expect(projectOfferFlow({ ...input, greenAfterZone: { ...marginal, conditionalAssumption: ' ' } }, limits).afterZonePerHour).toMatchObject(ready('18','5'));
});
it('preserva estados ausentes, frações inválidas, capacidade zero e duração nula', () => {
  for (const occupancyFraction of [n('1.01'), n('-0.1'), missing]) {
    expect(projectOfferFlow({ ...input, occupancyFraction }, limits)).toMatchObject({
      greenPerHour: ready('9','5'), capacityPerHour: { status: 'unavailable' }, executablePerHour: { status: 'unavailable' } });
  }
  expect(projectOfferFlow({ ...input, occupancyFraction: n('0') }, limits).executablePerHour).toMatchObject(ready('0'));
  expect(projectOfferFlow({ ...input, tripMinutes: missing }, limits).capacityPerHour.status).toBe('unavailable');
  expect(projectOfferFlow({ ...input, pickupMinutes: n('0'), tripMinutes: n('0'), returnMinutes: n('0'), otherCycleMinutes: n('0') }, limits).capacityPerHour.status).toBe('unavailable');
  expect(projectOfferFlow({ ...input, offersPerHour: n('0') }, limits).greenPerHour).toMatchObject(ready('0'));
  expect(projectOfferFlow(input, { ...limits, maxDigits: 0 }).executablePerHour.status).toBe('unavailable');
});
