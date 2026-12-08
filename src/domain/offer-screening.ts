/** MPL-2.0 · RCF §§5 e 9.2 · FT-005.2a. */
import type { ExactLimits } from './exact';
import { classifyOfferBand, type BandResult, type Thresholds } from './offer-band';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import { NUMERIC_RULES } from './validation';

export type TerritoryCheck = 'unchecked' | 'inside' | 'outside';
const ratingRule = { ...NUMERIC_RULES.nonNegative, maximum: '5' };
const minimumRating = { numerator: '24', denominator: '5' };

/** Critérios eliminatórios independentes da estimativa de ganho da oferta. */
export function screenOffer(rating: NumericInput, territory: TerritoryCheck, limits: ExactLimits) {
  return screenResolvedOffer(resolveNumericInput(rating, ratingRule, limits), territory, limits);
}

export function screenOfferWithRatingBand(rating: NumericInput, territory: TerritoryCheck, bounds: Thresholds, limits: ExactLimits) {
  const score = resolveNumericInput(rating, ratingRule, limits);
  const metric = score.status === 'invalid' ? { status: 'unavailable' as const, reason: score.validation.message } : score;
  const band = classifyOfferBand(metric, bounds, { ...ratingRule, minimum: '4.8' }, limits);
  return { ...screenResolvedOffer(score, territory, limits, band), band };
}

function screenResolvedOffer(score: ReturnType<typeof resolveNumericInput>, territory: TerritoryCheck, limits: ExactLimits, band?: BandResult) {
  const blockers: string[] = [];
  const pending: string[] = [];
  if (score.status === 'ready') {
    const comparison = compareExactRationals(score.value, minimumRating, limits);
    if (comparison.status === 'unavailable') pending.push(comparison.reason);
    else if (comparison.order < 0) blockers.push('Nota do passageiro abaixo de 4,80.');
    else if (band?.status === 'red') blockers.push('Nota do passageiro abaixo do limite ruim configurado.');
    if (band?.status === 'unavailable') pending.push('Faixa de nota pendente — ' + band.reason);
  } else {
    pending.push('Confira a nota do passageiro na escala de 0 a 5.');
  }
  if (territory === 'outside') blockers.push('Destino fora do território de operação.');
  else if (territory !== 'inside') pending.push('Confira manualmente o território do destino.');
  const status = blockers.length ? 'reject' : pending.length ? 'pending' : 'continue-assessment';
  return { status, blockers, pending } as const;
}
