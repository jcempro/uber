/** MPL-2.0 · RCF §9.1 · FT-005.3a. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import type { calculateOfferCard } from './offer-card';
import { NUMERIC_RULES } from './validation';

type Gains = Pick<ReturnType<typeof calculateOfferCard>, 'payoutPerKm' | 'payoutPerHour'>;
type Thresholds = Readonly<{ badBelow: NumericInput; goodFrom: NumericInput }>;
export type GainThresholds = Readonly<Record<keyof Gains, Thresholds>>;
type Band = 'red' | 'yellow' | 'green';
type GainResult = { readonly status: Band } | { readonly status: 'unavailable'; readonly reason: string };

function classifyGain(metric: Gains['payoutPerKm'], bounds: Thresholds, limits: ExactLimits): GainResult {
  if (metric.status === 'unavailable') return metric;
  const low = resolveNumericInput(bounds.badBelow, NUMERIC_RULES.nonNegative, limits);
  const high = resolveNumericInput(bounds.goodFrom, NUMERIC_RULES.nonNegative, limits);
  if (low.status !== 'ready') return { status: 'unavailable',
    reason: 'Ruim abaixo de — ' + (low.status === 'invalid' ? low.validation.message : low.reason) };
  if (high.status !== 'ready') return { status: 'unavailable',
    reason: 'Bom a partir de — ' + (high.status === 'invalid' ? high.validation.message : high.reason) };
  const boundsOrder = compareExactRationals(low.value, high.value, limits);
  if (boundsOrder.status === 'unavailable') return boundsOrder;
  if (boundsOrder.order >= 0) return { status: 'unavailable', reason: 'O limite ruim deve ser inferior ao limite bom.' };

  const lowerComparison = compareExactRationals(metric.value, low.value, limits);
  if (lowerComparison.status === 'unavailable') return lowerComparison;
  if (lowerComparison.order < 0) return { status: 'red' };
  const upperComparison = compareExactRationals(metric.value, high.value, limits);
  if (upperComparison.status === 'unavailable') return upperComparison;
  return { status: upperComparison.order < 0 ? 'yellow' : 'green' };
}

/** Pior faixa entre os dois ganhos da oferta. A política de aceite usa critérios adicionais. */
export function classifyOfferGains(card: Gains, thresholds: GainThresholds, limits: ExactLimits) {
  const payoutPerKm = classifyGain(card.payoutPerKm, thresholds.payoutPerKm, limits);
  const payoutPerHour = classifyGain(card.payoutPerHour, thresholds.payoutPerHour, limits);
  const bands = [payoutPerKm.status, payoutPerHour.status];
  const worst = bands.includes('red') ? 'red' : bands.includes('unavailable') ? 'unavailable'
    : bands.includes('yellow') ? 'yellow' : 'green';
  return { payoutPerKm, payoutPerHour, worst } as const;
}
