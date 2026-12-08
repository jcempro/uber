/** MPL-2.0 · RCF §§9.1 e 9.3 · FT-005.4. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import type { calculateOfferCard } from './offer-card';
import { NUMERIC_RULES } from './validation';

const floorRule = { ...NUMERIC_RULES.nonNegative, maximum: '100', maximumInclusive: false };

export function checkOfferProfitFloor(
  profitPercent: ReturnType<typeof calculateOfferCard>['profitPercent'], floor: NumericInput, limits: ExactLimits,
) {
  const minimum = resolveNumericInput(floor, floorRule, limits);
  if (minimum.status === 'invalid') return { status: 'pending', reason: minimum.validation.message } as const;
  if (minimum.status === 'unavailable') return { status: 'pending', reason: minimum.reason } as const;
  if (minimum.value.numerator === '0') {
    return { status: 'pending', reason: 'Zero desativa o filtro. Informe um piso percentual ativo.' } as const;
  }
  if (profitPercent.status === 'unavailable') return { status: 'pending', reason: profitPercent.reason } as const;
  const comparison = compareExactRationals(profitPercent.value, minimum.value, limits);
  if (comparison.status === 'unavailable') return { status: 'pending', reason: comparison.reason } as const;
  if (comparison.order < 0) return { status: 'reject', reason: 'Lucro percentual da oferta abaixo do piso informado.' } as const;
  return { status: 'met', reason: 'O lucro percentual da oferta atende ao piso informado.' } as const;
}
