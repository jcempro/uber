/** MPL-2.0 · RCF §§5 e 9.3 · FT-005.6. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import type { OfferCardInputs } from './offer-card';
import { NUMERIC_RULES } from './validation';

export const legCaps = [
  { key: 'pickupKm', label: 'Distância da coleta', unit: 'km' },
  { key: 'pickupMinutes', label: 'Tempo da coleta', unit: 'min' },
  { key: 'tripKm', label: 'Distância da viagem', unit: 'km' },
  { key: 'tripMinutes', label: 'Tempo da viagem', unit: 'min' },
] as const;
export type LegCapKey = typeof legCaps[number]['key'];
type Cap = NumericInput | 'disabled';
export type LegCaps = Readonly<Record<LegCapKey, Cap>>;

export function checkLegCaps(inputs: Pick<OfferCardInputs, LegCapKey>, caps: LegCaps, limits: ExactLimits) {
  const blockers: string[] = [];
  const pending: string[] = [];
  for (const { key, label } of legCaps) {
    const cap = caps[key];
    if (cap === 'disabled') continue;
    const maximum = resolveNumericInput(cap, NUMERIC_RULES.nonNegative, limits);
    if (maximum.status !== 'ready') {
      pending.push('Teto de ' + label.toLowerCase() + ' — ' + (maximum.status === 'invalid' ? maximum.validation.message : maximum.reason));
      continue;
    }
    const actual = resolveNumericInput(inputs[key], NUMERIC_RULES.nonNegative, limits);
    if (actual.status !== 'ready') {
      pending.push(label + ' — ' + (actual.status === 'invalid' ? actual.validation.message : actual.reason));
      continue;
    }
    const comparison = compareExactRationals(actual.value, maximum.value, limits);
    if (comparison.status === 'unavailable') pending.push(label + ' — ' + comparison.reason);
    else if (comparison.order > 0) blockers.push(label + ' acima do teto informado.');
  }
  return { blockers, pending };
}
