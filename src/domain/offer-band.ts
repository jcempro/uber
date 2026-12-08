/** MPL-2.0 · RCF §9.1 · FT-005.5. */
import type { ExactLimits, ExactRational } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericConstraints, NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';

export type Thresholds = Readonly<{ badBelow: NumericInput; goodFrom: NumericInput }>;
type Metric = { readonly status: 'ready'; readonly value: ExactRational }
  | { readonly status: 'unavailable'; readonly reason: string };
export type BandResult = { readonly status: 'red' | 'yellow' | 'green' }
  | { readonly status: 'unavailable'; readonly reason: string };

export function classifyOfferBand(metric: Metric, bounds: Thresholds, constraints: NumericConstraints, limits: ExactLimits): BandResult {
  if (metric.status === 'unavailable') return metric;
  const low = resolveNumericInput(bounds.badBelow, constraints, limits);
  const high = resolveNumericInput(bounds.goodFrom, constraints, limits);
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
