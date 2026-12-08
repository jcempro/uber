/** MPL-2.0 · RCF §§5 e 9.2 · FT-005.2a. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import { NUMERIC_RULES } from './validation';

export type TerritoryCheck = 'unchecked' | 'inside' | 'outside';
const ratingRule = { ...NUMERIC_RULES.nonNegative, maximum: '5' };
const minimumRating = { numerator: '24', denominator: '5' };

/** Critérios eliminatórios independentes da estimativa de ganho da oferta. */
export function screenOffer(rating: NumericInput, territory: TerritoryCheck, limits: ExactLimits) {
  const blockers: string[] = [];
  const pending: string[] = [];
  const score = resolveNumericInput(rating, ratingRule, limits);
  if (score.status === 'ready') {
    const comparison = compareExactRationals(score.value, minimumRating, limits);
    if (comparison.status === 'unavailable') pending.push(comparison.reason);
    else if (comparison.order < 0) blockers.push('Nota do passageiro abaixo de 4,80.');
  } else {
    pending.push('Confira a nota do passageiro na escala de 0 a 5.');
  }
  if (territory === 'outside') blockers.push('Destino fora do território de operação.');
  else if (territory !== 'inside') pending.push('Confira manualmente o território do destino.');
  const status = blockers.length ? 'reject' : pending.length ? 'pending' : 'continue-assessment';
  return { status, blockers, pending } as const;
}
