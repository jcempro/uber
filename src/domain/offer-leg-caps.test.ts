/** MPL-2.0 · RCF §9.3 · FT-005.6. */
import { expect, it } from 'vitest';
import type { NumericInput } from './model';
import { checkLegCaps, type LegCaps } from './offer-leg-caps';

const n = (value: string): NumericInput => ({ status: 'provided', value });
const blank: NumericInput = { status: 'not-provided', reason: 'Ainda não informado.' };
const limits = { maxDigits: 256, maxInputLength: 128 };
const legs = { pickupKm: n('0.1'), pickupMinutes: n('0.5'), tripKm: n('0.3'), tripMinutes: n('1.5') };
const none: LegCaps = { pickupKm: 'disabled', pickupMinutes: 'disabled', tripKm: 'disabled', tripMinutes: 'disabled' };

it('inclui igualdade por trecho e compara sem arredondar ou trocar unidades', () => {
  expect(checkLegCaps(legs, legs, limits)).toEqual({ blockers: [], pending: [] });
  const close = { ...legs, tripKm: n('0.299999'), pickupMinutes: n('0.499999') };
  expect(checkLegCaps(legs, close, limits)).toEqual({
    blockers: ['Tempo da coleta acima do teto informado.', 'Distância da viagem acima do teto informado.'], pending: [],
  });
});
it('acumula os quatro excessos e distingue teto zero de teto retirado', () => {
  const zero = { pickupKm: n('0'), pickupMinutes: n('0'), tripKm: n('0'), tripMinutes: n('0') };
  expect(checkLegCaps(legs, zero, limits).blockers).toHaveLength(4);
  expect(checkLegCaps(zero, zero, limits)).toEqual({ blockers: [], pending: [] });
  expect(checkLegCaps(legs, none, limits)).toEqual({ blockers: [], pending: [] });
});
it('retém bloqueios e pendências independentes de limite, medição e orçamento', () => {
  const caps = { pickupKm: n('0'), pickupMinutes: blank, tripKm: n('-1'), tripMinutes: n('2') };
  const partial = checkLegCaps({ ...legs, tripMinutes: blank }, caps, limits);
  expect(partial.blockers).toEqual(['Distância da coleta acima do teto informado.']);
  expect(partial.pending).toHaveLength(3);
  expect(checkLegCaps(legs, legs, { ...limits, maxDigits: 0 }).pending).toHaveLength(4);
});
